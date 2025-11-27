"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TreePine, UserPlus, ArrowLeft } from "lucide-react";
import { createTree } from "@/app/services/create-tree";
import { createPeople } from "@/app/services/add-people";
import { addTreeMemberships } from "@/app/services/add-people-to-tree";

export default function NewTreePage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);

  // Paso 1
  const [treeName, setTreeName] = useState("");
  const [treeDescription, setTreeDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [treeId, setTreeId] = useState<string | null>(null);

  // Paso 2
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState<
    "Unknown" | "Male" | "Female" | undefined
  >("Unknown");
  const [birthDate, setBirthDate] = useState("");
  const [isLiving, setIsLiving] = useState(true);
  const [notes, setNotes] = useState("");

  // Estado de carga / error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStep1Valid = treeName.trim().length > 0;
  const isStep2Valid = firstName.trim().length > 0;

  // Crear árbol
  async function handleCreateTree() {
    if (!isStep1Valid) return;
    setLoading(true);
    setError(null);
    setStep(2);
    setLoading(false);
  }

  // Crear persona raíz y asociarla
  async function handleCreateRootPerson(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isStep2Valid) return;
    setLoading(true);
    setError(null);

    try {
      // Crear persona raíz
      const peopleResponse = await createPeople([
        {
          first_name: firstName,
          last_name: lastName,
          gender: gender,
          birth_date: birthDate || undefined,
          is_living: isLiving,
          notes,
        },
      ]);

      const personId =
        peopleResponse?.people?.[0]?.id || peopleResponse?.[0]?.id;

      if (!personId)
        throw new Error("No se pudo obtener el ID de la persona raíz");

      // Actualizar el árbol con el root_person_id
      const tree = await createTree(
        treeName,
        treeDescription,
        personId,
        isPublic
      );
      setTreeId(tree.id);

      // Asociar persona raíz al árbol
      await addTreeMemberships([{ personId }], tree.id);

      // Redirigir al árbol recién creado
      router.push(`/trees/${tree.id}`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al crear persona raíz");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/trees" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Nuevo árbol genealógico
            </h1>
            <p className="text-muted-foreground mt-1">
              Primero creá el árbol, luego tu primera persona.
            </p>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="container mx-auto px-4 py-10 max-w-3xl">
        {error && (
          <p className="text-red-500 mb-4 text-center font-medium">{error}</p>
        )}

        {step === 1 && (
          <Card className="shadow-sm border border-border/60">
            <CardHeader className="flex flex-col items-center text-center">
              <TreePine className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Crear nuevo árbol</CardTitle>
              <CardDescription>
                Definí la información básica de tu árbol familiar.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="treeName">Nombre del árbol *</Label>
                <Input
                  id="treeName"
                  placeholder="Ej: Familia Gómez"
                  value={treeName}
                  onChange={(e) => setTreeName(e.target.value)}
                  required
                  className="border-1"
                  style={{ borderColor: "oklch(55% .15 200)" }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="treeDesc">Descripción</Label>
                <Textarea
                  id="treeDesc"
                  placeholder="Origen, notas generales..."
                  value={treeDescription}
                  onChange={(e) => setTreeDescription(e.target.value)}
                  rows={3}
                  className="border-1"
                  style={{ borderColor: "oklch(55% .15 200)" }}
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isPublic"
                  checked={isPublic}
                  onCheckedChange={(c) => setIsPublic(Boolean(c))}
                  className="border-1"
                  style={{ borderColor: "oklch(55% .15 200)" }}
                />
                <Label htmlFor="isPublic">Hacer público</Label>
              </div>
              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleCreateTree}
                  disabled={!isStep1Valid || loading}
                >
                  {loading ? "Creando..." : "Crear árbol y continuar"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="shadow-sm border border-border/60">
            <CardHeader className="flex flex-col items-center text-center">
              <UserPlus className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Persona raíz</CardTitle>
              <CardDescription>
                Ingresá los datos de una persona para comenzar tu árbol.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRootPerson} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Nombre *</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Apellido *</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Género</Label>
                    <select
                      id="gender"
                      className="block w-full border-1 rounded-md h-9 px-2 bg-background"
                      value={gender}
                      onChange={(e) =>
                        setGender(
                          e.target.value as "Unknown" | "Male" | "Female"
                        )
                      }
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    >
                      <option value="Unknown">Sin especificar</option>
                      <option value="Female">Femenino</option>
                      <option value="Male">Masculino</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Fecha de nacimiento</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="isLiving"
                    checked={isLiving}
                    onCheckedChange={(c) => setIsLiving(Boolean(c))}
                    className="border-1"
                    style={{ borderColor: "oklch(55% .15 200)" }}
                  />
                  <Label htmlFor="isLiving">Con vida</Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="border-1"
                    style={{ borderColor: "oklch(55% .15 200)" }}
                  />
                </div>

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Atrás
                  </Button>
                  <Button
                    type="submit"
                    className="gap-2"
                    disabled={!isStep2Valid || loading}
                  >
                    {loading ? (
                      "Guardando..."
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        Guardar persona y continuar
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
