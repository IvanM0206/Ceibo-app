"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Person } from "../../../types/person";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchPerson } from "@/app/services/get-person-by-id";
import { mergePeople } from "@/app/services/merge-people";
import { getTreeOfPerson } from "@/app/services/get-trees";

export type GenericRecord = {
  [key: string]: any;
};

const fieldLabels: Record<string, string> = {
  first_name: "Nombre",
  middle_name: "Segundo nombre",
  last_name: "Apellido",
  maiden_name: "Apellido de soltera",
  gender: "Género",
  birth_date: "Fecha de nacimiento",
  birth_place: "Lugar de nacimiento",
  death_date: "Fecha de fallecimiento",
  death_place: "Lugar de fallecimiento",
  is_living: "Vive?",
  notes: "Notas",
  residence_place: "Lugar de residencia",
  academic_level: "Nivel académico",
  occupation: "Ocupación",
};

function translateValue(field: string, value: any) {
  if (value === null || value === undefined) return "";

  if (field === "is_living") {
    return value ? "Sí" : "No";
  }

  if (field === "gender") {
    const map: Record<string, string> = {
      Male: "Masculino",
      Female: "Femenino",
      Unknown: "Desconocido",
    };
    return map[value] ?? value;
  }

  return value;
}
export default function CompareRecords() {
  const params = useParams();

  const idAParam = params.idA;
  const idBParam = params.idB;

  const idA =
    typeof idAParam === "string"
      ? idAParam
      : Array.isArray(idAParam)
      ? idAParam[0]
      : "";

  const idB =
    typeof idBParam === "string"
      ? idBParam
      : Array.isArray(idBParam)
      ? idBParam[0]
      : "";

  const [recordA, setRecordA] = useState<Person | null>(null);
  const [recordB, setRecordB] = useState<Person | null>(null);

  const [unificando, setUnificando] = useState(false);

  const allFields = useMemo(() => {
    return Array.from(
      new Set([...Object.keys(recordA || {}), ...Object.keys(recordB || {})])
    );
  }, [recordA, recordB]);

  const [selectedValues, setSelectedValues] = useState<GenericRecord>(() => {
    const initial: GenericRecord = {};

    allFields.forEach((field: string) => {
      const fieldParsed = field as keyof Person;
      const a = recordA?.[fieldParsed];
      const b = recordB?.[fieldParsed];

      if (a && !b) initial[field] = a;
      else if (b && !a) initial[field] = b;
      else initial[field] = a ?? b ?? "";
    });

    return initial;
  });

  const router = useRouter();

  const selectValue = (field: string, value: any) => {
    setSelectedValues((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchDataIds() {
      if (!idA || !idB) return;
      try {
        const personA = await fetchPerson(idA);
        const personB = await fetchPerson(idB);
        if (isMounted && personA && personB) {
          setRecordA(personA.data);
          setRecordB(personB.data);
        }
      } catch (err) {
        console.error("Error:", err);
      }
    }

    fetchDataIds();
    return () => {
      isMounted = false;
    };
  }, [idA, idB]);

  useEffect(() => {
    if (!recordA || !recordB) return;

    const initial: GenericRecord = {};

    allFields.forEach((field: string) => {
      if (field === "id") return;

      const fieldParsed = field as keyof Person;
      const a = recordA[fieldParsed];
      const b = recordB[fieldParsed];

      if (a !== undefined && b !== undefined && a === b) {
        initial[field] = a;
      } else if (a && !b) {
        initial[field] = a;
      } else if (b && !a) {
        initial[field] = b;
      } else {
        initial[field] = a ?? b ?? "";
      }
    });

    setSelectedValues(initial);
  }, [recordA, recordB, allFields]);

  async function unification() {
    setUnificando(true);
    const requiredFields = ["first_name", "last_name"];

    for (const field of requiredFields) {
      if (!selectedValues[field] || selectedValues[field].trim() === "") {
        alert(`El campo "${fieldLabels[field] ?? field}" es obligatorio.`);
        setUnificando(false);
        return;
      }
    }

    try {
      const result = await mergePeople(
        recordA!.id,
        recordB!.id,
        selectedValues
      );

      const newId = result;

      // Buscar árbol de newId de persona
      const tree = await getTreeOfPerson(newId);

      if (!newId) {
        console.error("No se recibió el ID del registro unificado");
        router.back();
        return;
      }

      router.push(`/trees/${tree.tree_id}`);
    } catch (err) {
      console.error("Error:", err);
    }
  }

  return (
    <div>
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-2 px-4 py-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Unificación de Registros
            </h1>
            <p className="text-muted-foreground mt-1">
              Compará los campos de los registros, elegí cuales queres y crea un
              solo registro con toda la información
            </p>
          </div>
        </div>
      </header>

      <div className="w-full mt-5 p-6 border rounded-2xl bg-white space-y-6 shadow-sm">
        {allFields.map((field) => {
          if (field !== "id") {
            const fieldParsed = field as keyof Person;
            const valueA = recordA?.[fieldParsed] ?? "";
            const valueB = recordB?.[fieldParsed] ?? "";
            const selected = selectedValues[field];

            const isEmptyA =
              valueA === "" || valueA === null || valueA === undefined;
            const isEmptyB =
              valueB === "" || valueB === null || valueB === undefined;

            if (isEmptyA && isEmptyB) return null;

            return (
              <div
                key={field}
                className="p-4 border rounded-xl bg-gray-50 flex flex-col gap-3"
              >
                <h3 className="font-semibold text-lg capitalize text-gray-700">
                  {fieldLabels[field] || field}
                </h3>

                <div className="grid grid-cols-3 gap-4 items-center">
                  {/* Valor A */}
                  <button
                    type="button"
                    onClick={() => selectValue(field, valueA)}
                    className={`p-3 rounded-xl border text-left transition ${
                      selected === valueA
                        ? "border-green-600 bg-green-100"
                        : "border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    <strong className="text-black">A:</strong>{" "}
                    {translateValue(field, valueA) || (
                      <span className="text-gray-400">— sin datos —</span>
                    )}
                  </button>

                  {/* Valor B */}
                  <button
                    type="button"
                    onClick={() => selectValue(field, valueB)}
                    className={`p-3 rounded-xl border text-left transition ${
                      selected === valueB
                        ? "border-green-600 bg-green-100"
                        : "border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    <strong className="text-black">B:</strong>{" "}
                    {translateValue(field, valueB) || (
                      <span className="text-gray-400">— sin datos —</span>
                    )}
                  </button>

                  {/* Resultado final */}
                  <div className="p-3 border rounded-xl bg-white text-black">
                    <strong>Final:</strong>{" "}
                    {selected !== undefined ? (
                      translateValue(field, selected)
                    ) : (
                      <span className="text-gray-400">— sin datos —</span>
                    )}
                  </div>
                </div>
              </div>
            );
          }
        })}

        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            className="px-6 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 transition"
            onClick={() => {
              router.back();
            }}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="px-6 py-2 cursor-pointer rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition"
            onClick={unification}
          >
            {unificando ? "Unificándose..." : "Unificar"}
          </button>
        </div>
      </div>
    </div>
  );
}
