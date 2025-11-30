"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, ArrowLeft, TreePine } from "lucide-react";
import Link from "next/link";
import { getPeopleDistances } from "../services/get-distances-people";
import { getTreeOfPerson } from "../services/get-trees";
import { deleteComparation } from "../services/delete-distances";
import { Person } from "../types/person";
import Loading from "../components/Loading";

const fieldLabels: Record<string, string> = {
  first_name: "Nombre",
  last_name: "Apellido",
  gender: "Género",
  birth_date: "Fecha de nacimiento",
  death_date: "Fecha de fallecimiento",
  birth_place: "Lugar de nacimiento",
  death_place: "Lugar de fallecimiento",
};

export default function ComparacionRegistros() {
  const [search, setSearch] = useState("");

  const [comparaciones, setComparaciones] = useState<
    {
      id: number;
      full: {
        field: string;
        score: number;
        detail: any;
      }[];
      personA: Person;
      personB: Person;
      score: number;
      topMatches: {
        field: string;
        score: number;
        detail: any;
      }[];
    }[]
  >([]);

  const [comparacionesHechas, setComparacionesHechas] = useState(false);

  const [query, setQuery] = useState("");

  function formatFieldResult(field: string, detail: any, score: number) {
    switch (field) {
      case "gender":
        if (detail.same === null) return "Sin datos";
        return detail.same ? "Mismo género" : "Género distinto";

      case "birth_date":
      case "death_date":
        if (detail.diffYears == null) return "Sin datos";
        return `Diferencia: ±${detail.diffYears} años`;

      case "birth_place":
      case "death_place":
        let txt = `${score}%`;
        if (detail.geoDistanceKm != null)
          txt += ` (distancia ${detail.geoDistanceKm} km)`;
        if (score === 0) return "Sin datos";
        return txt;

      default:
        return `${score}% sim.`;
    }
  }

  const filtradas = comparaciones.filter(
    (c) =>
      c.personA.first_name.toLowerCase().includes(search.toLowerCase()) ||
      c.personB.first_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCancelar = (personAId: string, personBId: string) => {
    deleteComparation(personAId, personBId)
      .then((data) => {
        const deleted = data[0];
        if (!deleted) return;

        const id1 = String(deleted.person_one_id);
        const id2 = String(deleted.person_two_id);

        setComparaciones((prev) =>
          prev.filter((item) => {
            const a = String(item.personA.id);
            const b = String(item.personB.id);

            return !((a === id1 && b === id2) || (a === id2 && b === id1));
          })
        );
      })
      .catch((err) => {
        console.error("El error obtenido fue: ", err);
        alert("Error eliminando distancias: ");
      });
  };

  async function handleVerArboles(
    person_one_id: string,
    person_two_id: string
  ) {
    try {
      console.log("IDs", person_one_id, person_two_id);

      const [personOne, personTwo] = await Promise.all([
        getTreeOfPerson(person_one_id),
        getTreeOfPerson(person_two_id),
      ]);

      console.log("Personas", personOne);

      if (!personOne.tree_id) {
        alert("La primera persona no pertenece a ningún árbol.");
        return;
      }

      if (!personTwo.tree_id) {
        alert("La segunda persona no pertenece a ningún árbol.");
        return;
      }

      window.location.href = `/dual-view/${personOne.tree_id}/${personTwo.tree_id}?a=${person_one_id}&b=${person_two_id}`;
    } catch (err) {
      console.error(err);
      alert("Error obteniendo los árboles.");
    }
  }

  async function getDistances() {
    getPeopleDistances()
      .then((people) => {
        const ordenadas = people.sort((a, b) => b.score - a.score);

        setComparaciones(ordenadas);
        setComparacionesHechas(true);
      })
      .catch((err) => {
        alert("Error obteniendo distancias.");
      });
  }

  useEffect(() => {
    getDistances();
  }, []);

  return (
    <div className="h-screen bg-gray-50">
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
              Comparación de Registros
            </h1>
            <p className="text-muted-foreground mt-1">
              Revisá las coincidencias potenciales entre personas para decidir
              si unificarlas o descartarlas.
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        {!comparacionesHechas ? (
          <Loading />
        ) : (
          <>
            {comparacionesHechas && filtradas.length === 0 ? (
              <Card className="p-6 text-center border border-gray-300 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">
                    No se hallaron duplicados
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-600">
                  No se encontraron coincidencias considerables.
                </CardContent>
              </Card>
            ) : (
              filtradas.map((c) => (
                <Card key={c.id} className="hover:shadow-md transition">
                  <CardHeader className="flex justify-between items-center">
                    <CardTitle className="text-lg font-semibold">
                      <div className="flex items-center gap-4">
                        {/* PERSONA A */}
                        <div className="flex items-center gap-2">
                          <User className="w-5 h-5 text-gray-600" />
                          <span>
                            {c.personA.first_name} {c.personA.last_name}
                          </span>
                        </div>

                        <span className="opacity-60">↔</span>

                        {/* PERSONA B */}
                        <div className="flex items-center gap-2">
                          <span>
                            {c.personB.first_name} {c.personB.last_name}
                          </span>

                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex items-center gap-2 border border-gray-300"
                            onClick={() =>
                              handleVerArboles(c.personA.id, c.personB.id)
                            }
                          >
                            <TreePine className="h-4 w-4" />
                            <span>Ver árboles</span>
                          </Button>
                        </div>
                      </div>
                    </CardTitle>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-600">
                        Similitud:
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          c.score > 85
                            ? "text-green-600"
                            : c.score > 70
                            ? "text-yellow-600"
                            : "text-red-600"
                        }`}
                      >
                        {c.score}%
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    {c.full.map((crit, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-100 rounded-lg p-2 border border-gray-200"
                      >
                        <p className="font-medium capitalize">
                          {fieldLabels[crit.field] ?? crit.field}
                        </p>

                        <p className="text-gray-600">
                          {formatFieldResult(
                            crit.field,
                            crit.detail,
                            Math.round(crit.score * 100)
                          )}
                        </p>
                      </div>
                    ))}
                  </CardContent>

                  <CardFooter className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      className="border-red-500 bg-red-500 text-white hover:bg-red-700"
                      onClick={() => handleCancelar(c.personA.id, c.personB.id)}
                    >
                      Rechazar
                    </Button>

                    <Button
                      variant="ghost"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      asChild
                    >
                      <Link
                        href={`/duplicates/${c.personA.id}/${c.personB.id}`}
                      >
                        Unificar
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </>
        )}
      </main>
    </div>
  );
}
