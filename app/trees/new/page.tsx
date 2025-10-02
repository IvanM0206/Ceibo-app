"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, TreePine, Plus, UserPlus } from "lucide-react";
import Link from "next/link";

type Gender = "Male" | "Female" | "Unknown";
type RelationshipType = "parent" | "child" | "spouse" | "sibling";

type Person = {
  id: string;
  firstName: string;
  lastName?: string;
  gender: Gender;
  birthDate?: string;
  isLiving: boolean;
  notes?: string;
};

type Relationship = {
  id: string;
  person1Id: string;
  person2Id: string;
  type: RelationshipType;
  startDate?: string;
  endDate?: string;
  notes?: string;
};

function uuid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function NewTreePage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Estado del árbol (en memoria)
  const [treeName, setTreeName] = useState("");
  const [treeDescription, setTreeDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [people, setPeople] = useState<Person[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [rootPersonId, setRootPersonId] = useState<string | null>(null);

  // Persona "en contexto" para agregar parientes
  const [focusPersonId, setFocusPersonId] = useState<string | null>(null);

  // Formulario de persona rápida para “Agregar pariente”
  const [quickForm, setQuickForm] = useState<{
    visible: boolean;
    mode: "parent" | "spouse" | "child" | "sibling" | null;
    firstName: string;
    lastName: string;
    gender: Gender;
    birthDate: string;
    isLiving: boolean;
    notes: string;
  }>({
    visible: false,
    mode: null,
    firstName: "",
    lastName: "",
    gender: "Unknown",
    birthDate: "",
    isLiving: true,
    notes: "",
  });

  // Helpers
  const focusPerson = useMemo(
    () => people.find((p) => p.id === focusPersonId) || null,
    [people, focusPersonId]
  );

  function addPerson(p: Omit<Person, "id">): Person {
    const person: Person = { id: uuid(), ...p };
    setPeople((prev) => [...prev, person]);
    return person;
  }

  function addRelationship(
    a: string,
    b: string,
    type: RelationshipType,
    extra?: Partial<Relationship>
  ) {
    // Normalizamos spouse/sibling para evitar duplicados: person1Id < person2Id (lexicográfico)
    let person1Id = a;
    let person2Id = b;
    if (type === "spouse" || type === "sibling") {
      if (person1Id > person2Id)
        [person1Id, person2Id] = [person2Id, person1Id];
    }
    const exists = relationships.some(
      (r) =>
        r.type === type &&
        ((r.person1Id === person1Id && r.person2Id === person2Id) ||
          (type !== "spouse" &&
            type !== "sibling" &&
            r.person1Id === a &&
            r.person2Id === b))
    );
    if (exists) return;

    const rel: Relationship = {
      id: uuid(),
      person1Id,
      person2Id,
      type,
      ...extra,
    };
    setRelationships((prev) => [...prev, rel]);
  }

  // Paso 2: crear persona raíz (vos)
  function handleCreateRootPerson(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const firstName = String(fd.get("firstName") || "").trim();
    if (!firstName) return;
    const lastName = String(fd.get("lastName") || "").trim();
    const gender = (String(fd.get("gender")) || "Unknown") as Gender;
    const birthDate = String(fd.get("birthDate") || "");
    const isLiving = fd.get("isLiving") === "on";
    const notes = String(fd.get("notes") || "");

    const person = addPerson({
      firstName,
      lastName,
      gender,
      birthDate,
      isLiving,
      notes,
    });
    setRootPersonId(person.id);
    setFocusPersonId(person.id);
    setStep(3);
  }

  // Paso 3: abrir/cerrar mini-form de parientes
  function openQuick(mode: "parent" | "spouse" | "child" | "sibling") {
    if (!focusPersonId) return;
    setQuickForm({
      visible: true,
      mode,
      firstName: "",
      lastName: "",
      gender: "Unknown",
      birthDate: "",
      isLiving: true,
      notes: "",
    });
  }

  function submitQuick(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!quickForm.mode || !focusPersonId) return;

    const newP = addPerson({
      firstName: quickForm.firstName.trim(),
      lastName: quickForm.lastName.trim(),
      gender: quickForm.gender,
      birthDate: quickForm.birthDate,
      isLiving: quickForm.isLiving,
      notes: quickForm.notes.trim(),
    });

    // Creamos la relación en función del “modo”
    switch (quickForm.mode) {
      case "parent":
        // parent va de nuevo → foco (nuevo es padre/madre de foco)
        addRelationship(newP.id, focusPersonId, "parent");
        break;
      case "child":
        // foco es padre/madre del nuevo
        addRelationship(focusPersonId, newP.id, "parent");
        break;
      case "spouse":
        addRelationship(focusPersonId, newP.id, "spouse");
        break;
      case "sibling":
        addRelationship(focusPersonId, newP.id, "sibling");
        break;
    }

    setQuickForm((q) => ({ ...q, visible: false, mode: null }));
  }

  function removePerson(personId: string) {
    // Eliminar persona y sus relaciones
    setRelationships((rels) =>
      rels.filter((r) => r.person1Id !== personId && r.person2Id !== personId)
    );
    setPeople((pp) => pp.filter((p) => p.id !== personId));
    if (focusPersonId === personId)
      setFocusPersonId(
        rootPersonId && people.some((p) => p.id === rootPersonId)
          ? rootPersonId
          : people[0]?.id || null
      );
    if (rootPersonId === personId) setRootPersonId(null);
  }

  function removeRelationship(relId: string) {
    setRelationships((rels) => rels.filter((r) => r.id !== relId));
  }

  function handleFinish() {
    const payload = {
      name: treeName.trim(),
      description: treeDescription.trim(),
      isPublic,
      rootPersonId,
      people,
      relationships,
    };
    console.log("Árbol listo para enviar al backend:", payload);
    // Por ahora volvemos al listado (o dejá un toast)
    router.push("/trees");
  }

  const isStep1Valid = treeName.trim().length > 0;
  const isStep2Valid = !!rootPersonId;
  const isStep3Valid = people.length > 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/trees" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver a Árboles
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Nuevo Árbol Genealógico
              </h1>
              <p className="text-muted-foreground mt-1">
                Cargá tu árbol paso a paso, sin backend todavía.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Pasos */}
        <div className="mb-6 flex items-center gap-2 text-sm">
          {([1, 2, 3, 4] as const).map((n) => (
            <div key={n} className="flex items-center gap-2">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center ${
                  step === n
                    ? "bg-primary text-white"
                    : "bg-muted text-foreground"
                }`}
              >
                {n}
              </div>
              <span
                className={`${
                  step === n ? "font-medium" : "text-muted-foreground"
                }`}
              >
                {n === 1
                  ? "Árbol"
                  : n === 2
                  ? "Persona raíz"
                  : n === 3
                  ? "Parientes"
                  : "Revisión"}
              </span>
              {n < 4 && <div className="w-8 h-px bg-border mx-2" />}
            </div>
          ))}
        </div>

        {/* Paso 1: Info del árbol */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Información del árbol</CardTitle>
              <CardDescription>
                Definí lo mínimo para identificar tu árbol.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="treeName">Nombre del árbol *</Label>
                  <Input
                    id="treeName"
                    value={treeName}
                    onChange={(e) => setTreeName(e.target.value)}
                    placeholder="Ej: Familia Pérez"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="treeDesc">Descripción</Label>
                  <Textarea
                    id="treeDesc"
                    value={treeDescription}
                    onChange={(e) => setTreeDescription(e.target.value)}
                    placeholder="Notas generales, origen, etc."
                    rows={3}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="isPublic"
                    checked={isPublic}
                    onCheckedChange={(c) => setIsPublic(Boolean(c))}
                  />
                  <Label htmlFor="isPublic">Hacer público</Label>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" asChild>
                    <Link href="/trees">Cancelar</Link>
                  </Button>
                  <Button disabled={!isStep1Valid} onClick={() => setStep(2)}>
                    Continuar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 2: Persona raíz */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Persona raíz</CardTitle>
              <CardDescription>
                Normalmente sos vos; podés cambiarlo después.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={handleCreateRootPerson}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Nombre *</Label>
                    <Input id="firstName" name="firstName" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Apellido</Label>
                    <Input id="lastName" name="lastName" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Género</Label>
                    <select
                      id="gender"
                      name="gender"
                      className="block w-full border rounded-md h-9 px-2 bg-background"
                    >
                      <option value="Unknown">Sin especificar</option>
                      <option value="Female">Femenino</option>
                      <option value="Male">Masculino</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Fecha de nacimiento</Label>
                    <Input id="birthDate" name="birthDate" type="date" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="isLiving" name="isLiving" defaultChecked />
                  <Label htmlFor="isLiving">Con vida</Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas</Label>
                  <Textarea id="notes" name="notes" rows={3} />
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Atrás
                  </Button>
                  <div className="flex gap-2">
                    <Button type="submit" className="gap-2">
                      <UserPlus className="h-4 w-4" />
                      Usar como raíz
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Paso 3: Agregar parientes */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Personas</CardTitle>
                <CardDescription>Lista editable (en memoria).</CardDescription>
              </CardHeader>
              <CardContent>
                {people.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aún no hay personas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="focus">Persona en foco</Label>
                      <select
                        id="focus"
                        className="ml-auto border rounded-md h-9 px-2 bg-background"
                        value={focusPersonId ?? ""}
                        onChange={(e) =>
                          setFocusPersonId(e.target.value || null)
                        }
                      >
                        {people.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.firstName} {p.lastName ? p.lastName : ""}{" "}
                            {p.id === rootPersonId ? "(raíz)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    <ul className="divide-y border rounded-md">
                      {people.map((p) => (
                        <li
                          key={p.id}
                          className={`p-3 flex items-center justify-between ${
                            p.id === focusPersonId ? "bg-muted/50" : ""
                          }`}
                        >
                          <div>
                            <div className="font-medium">
                              {p.firstName} {p.lastName}
                              {p.id === rootPersonId && (
                                <span className="ml-2 text-xs text-primary">
                                  raíz
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {p.gender !== "Unknown"
                                ? p.gender
                                : "Género no especificado"}
                              {p.birthDate ? ` • Nac.: ${p.birthDate}` : ""}
                              {!p.isLiving ? " • Fallecido/a" : ""}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setFocusPersonId(p.id)}
                            >
                              Foco
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => removePerson(p.id)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-5">
                  <Button
                    variant="secondary"
                    className="gap-2 min-w-[120px] w-auto"
                    onClick={() => openQuick("parent")}
                    disabled={!focusPersonId}
                  >
                    <Plus className="h-4 w-4" /> Madre/Padre
                  </Button>

                  <Button
                    variant="secondary"
                    className="gap-2 min-w-[120px] w-auto"
                    onClick={() => openQuick("spouse")}
                    disabled={!focusPersonId}
                  >
                    <Plus className="h-4 w-4" /> Cónyuge
                  </Button>

                  <Button
                    variant="secondary"
                    className="gap-2 min-w-[120px] w-auto"
                    onClick={() => openQuick("child")}
                    disabled={!focusPersonId}
                  >
                    <Plus className="h-4 w-4" /> Hijo/a
                  </Button>

                  <Button
                    variant="secondary"
                    className="gap-2 min-w-[120px] w-auto"
                    onClick={() => openQuick("sibling")}
                    disabled={!focusPersonId}
                  >
                    <Plus className="h-4 w-4" /> Hermano/a
                  </Button>
                </div>

                {quickForm.visible && (
                  <form
                    className="mt-4 border rounded-md p-4 space-y-3"
                    onSubmit={submitQuick}
                  >
                    <div className="text-sm text-muted-foreground">
                      Agregando{" "}
                      <b>
                        {quickForm.mode === "parent"
                          ? "madre/padre"
                          : quickForm.mode === "spouse"
                          ? "cónyuge"
                          : quickForm.mode === "child"
                          ? "hijo/a"
                          : "hermano/a"}
                      </b>{" "}
                      de{" "}
                      <b>
                        {focusPerson
                          ? `${focusPerson.firstName} ${
                              focusPerson.lastName || ""
                            }`
                          : "..."}
                      </b>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label>Nombre *</Label>
                        <Input
                          value={quickForm.firstName}
                          onChange={(e) =>
                            setQuickForm((q) => ({
                              ...q,
                              firstName: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Apellido</Label>
                        <Input
                          value={quickForm.lastName}
                          onChange={(e) =>
                            setQuickForm((q) => ({
                              ...q,
                              lastName: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Género</Label>
                        <select
                          className="block w-full border rounded-md h-9 px-2 bg-background"
                          value={quickForm.gender}
                          onChange={(e) =>
                            setQuickForm((q) => ({
                              ...q,
                              gender: e.target.value as Gender,
                            }))
                          }
                        >
                          <option value="Unknown">Sin especificar</option>
                          <option value="Female">Femenino</option>
                          <option value="Male">Masculino</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label>Fecha de nacimiento</Label>
                        <Input
                          type="date"
                          value={quickForm.birthDate}
                          onChange={(e) =>
                            setQuickForm((q) => ({
                              ...q,
                              birthDate: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="quickIsLiving"
                        checked={quickForm.isLiving}
                        onCheckedChange={(c) =>
                          setQuickForm((q) => ({ ...q, isLiving: Boolean(c) }))
                        }
                      />
                      <Label htmlFor="quickIsLiving">Con vida</Label>
                    </div>
                    <div className="space-y-1">
                      <Label>Notas</Label>
                      <Textarea
                        rows={2}
                        value={quickForm.notes}
                        onChange={(e) =>
                          setQuickForm((q) => ({ ...q, notes: e.target.value }))
                        }
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() =>
                          setQuickForm((q) => ({
                            ...q,
                            visible: false,
                            mode: null,
                          }))
                        }
                      >
                        Cancelar
                      </Button>
                      <Button type="submit" className="gap-2">
                        <Plus className="h-4 w-4" /> Agregar
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Relaciones</CardTitle>
                <CardDescription>
                  Generadas automáticamente al agregar parientes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {relationships.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aún no hay relaciones.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {relationships.map((r) => {
                      const a = people.find((p) => p.id === r.person1Id);
                      const b = people.find((p) => p.id === r.person2Id);
                      if (!a || !b) return null;
                      const label =
                        r.type === "parent"
                          ? `${a.firstName} ${
                              a.lastName || ""
                            } es padre/madre de ${b.firstName} ${
                              b.lastName || ""
                            }`
                          : r.type === "child"
                          ? `${a.firstName} ${a.lastName || ""} es hijo/a de ${
                              b.firstName
                            } ${b.lastName || ""}`
                          : r.type === "spouse"
                          ? `${a.firstName} ${a.lastName || ""} es cónyuge de ${
                              b.firstName
                            } ${b.lastName || ""}`
                          : `${a.firstName} ${
                              a.lastName || ""
                            } es hermano/a de ${b.firstName} ${
                              b.lastName || ""
                            }`;

                      return (
                        <li
                          key={r.id}
                          className="border rounded-md p-3 flex items-center justify-between"
                        >
                          <div className="text-sm">{label}</div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeRelationship(r.id)}
                          >
                            Eliminar
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2 flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Atrás
              </Button>
              <Button disabled={!isStep3Valid} onClick={() => setStep(4)}>
                Continuar
              </Button>
            </div>
          </div>
        )}

        {/* Paso 4: Revisión */}
        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Revisión</CardTitle>
              <CardDescription>
                Confirmá que todo esté bien antes de guardar.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium mb-2">Árbol</h3>
                <div className="text-sm">
                  <div>
                    <b>Nombre:</b> {treeName}
                  </div>
                  <div>
                    <b>Público:</b> {isPublic ? "Sí" : "No"}
                  </div>
                  {treeDescription && (
                    <div>
                      <b>Descripción:</b> {treeDescription}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Personas ({people.length})</h3>
                <ul className="text-sm space-y-1">
                  {people.map((p) => (
                    <li key={p.id}>
                      • {p.firstName} {p.lastName}{" "}
                      {p.id === rootPersonId ? "(raíz)" : ""} — {p.gender}
                      {p.birthDate ? `, nac. ${p.birthDate}` : ""}
                      {!p.isLiving ? ", fallecido/a" : ""}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-medium mb-2">
                  Relaciones ({relationships.length})
                </h3>
                <ul className="text-sm space-y-1">
                  {relationships.map((r) => {
                    const a = people.find((p) => p.id === r.person1Id);
                    const b = people.find((p) => p.id === r.person2Id);
                    if (!a || !b) return null;
                    const t = r.type;
                    return (
                      <li key={r.id}>
                        • {t}: {a.firstName} {a.lastName} ↔ {b.firstName}{" "}
                        {b.lastName}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(3)}>
                  Atrás
                </Button>
                <Button className="gap-2" onClick={handleFinish}>
                  <TreePine className="h-4 w-4" />
                  Guardar (simulado)
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
