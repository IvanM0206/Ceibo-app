"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Person } from "../../../types/person";
import { fetchPerson } from "@/app/services/get-person-by-id";
import { mergePeople } from "@/app/services/merge-people";

export type GenericRecord = {
  [key: string]: any;
};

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

  // Obtener todos los campos presentes en cualquiera de los dos
  const allFields = useMemo(() => {
    return Array.from(
      new Set([...Object.keys(recordA || {}), ...Object.keys(recordB || {})])
    );
  }, [recordA, recordB]);

  // Estado: valores elegidos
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
      if (!idA || !idB) return; // don't call getPeopleData until we have a string id
      try {
        const personA = await fetchPerson(idA);
        const personB = await fetchPerson(idB);
        if (isMounted && personA && personB) {
          setRecordA(personA.data);
          setRecordB(personB.data);
        }
      } catch (err) {
        console.error("Error fetching people data:", err);
      }
    }

    fetchDataIds();
    return () => {
      isMounted = false;
    };
  }, [idA, idB]);

  async function unification() {
    console.log("records", recordA, recordB);
    mergePeople(recordA!.id, recordB!.id, selectedValues).then((data) => {
      router.back();
    }
    ).catch((err) => {
      console.error("Error unifying people:", err);
    })
  }

  return (
    <div className="w-full p-6 border rounded-2xl bg-white space-y-6 shadow-sm">
      <h2 className="text-3xl font-bold text-black">Comparar registros</h2>

      {allFields.map((field) => {
        if(field !== "id"){
          const fieldParsed = field as keyof Person;
        const valueA = recordA?.[fieldParsed] ?? "";
        const valueB = recordB?.[fieldParsed] ?? "";
        const selected = selectedValues[field];

        console.log(field, valueA, valueB);

        return (
          <div
            key={field}
            className="p-4 border rounded-xl bg-gray-50 flex flex-col gap-3"
          >
            <h3 className="font-semibold text-lg capitalize text-gray-700">
              {field}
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
                {String(valueA) || <span className="text-gray-400">— vacío —</span>}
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
                {String(valueB) || <span className="text-gray-400">— vacío —</span>}
              </button>

              {/* Resultado final */}
              <div className="p-3 border rounded-xl bg-white text-black">
                <strong>Final:</strong>{" "}
                {selected !== undefined ? String(selected) : <span className="text-gray-400">— vacío —</span>}
              </div>
            </div>
          </div>
        );
        }
      })}

      {/* BOTONES */}
      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          className="px-6 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 transition"
          onClick={() => {router.back();}}
        >
          Cancelar
        </button>

        <button
          type="button"
          className="px-6 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition"
          onClick={unification}
        >
          Terminar
        </button>
      </div>
    </div>
  );
}
