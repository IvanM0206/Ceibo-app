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
import { Input } from "@/components/ui/input";
import { Search, User, ArrowLeft } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { getPeopleDistances } from "../services/get-distances-people";
import { getTreeOfPerson } from "../services/get-trees";
import { TreePine } from "lucide-react";

const fieldLabels: Record<string, string> = {
  first_name: "Nombre",
  last_name: "Apellido",
  middle_name: "Segundo nombre",
  father_name: "Nombre del padre",
  mother_name: "Nombre de la madre",
  spouse_name: "Cónyuge",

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

  const [query, setQuery] = useState("");

  const handleSearch = () => {
    console.log("Buscando comparaciones con:", query);
  };

  // =========================
  // FORMATEADOR DE CAMPOS
  // =========================

  function formatFieldResult(field: string, detail: any, score: number) {
    console.log("num", score);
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
        if (detail.reason === "missing") txt = "Sin datos";
        if (detail.geoDistanceKm != null)
          txt += ` (distancia ${detail.geoDistanceKm} km)`;
        return txt;

      default:
        // STRING fields
        return `${score}% sim.`; // ejemplo: "87% sim."
    }
  }

  const filtradas = comparaciones.filter(
    (c) =>
      c.personA.first_name.toLowerCase().includes(search.toLowerCase()) ||
      c.personB.first_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleUnificar = (id: number) => {
    console.log(`Unificar registros de comparación ${id}`);
    // Aquí podrías llamar a una API o mostrar un modal de confirmación
  };

  const handleCancelar = (id: number) => {
    console.log(`Cancelar comparación ${id}`);
    // Aquí podrías actualizar estado o notificar al backend
  };

  async function handleVerArbol(personId: string) {
    try {
      const result = await getTreeOfPerson(personId);

      if (!result.tree_id) {
        alert("Esta persona no pertenece a ningún árbol.");
        return;
      }

      window.location.href = `/trees/${result.tree_id}`;
    } catch (err) {
      console.error(err);
      alert("Error obteniendo el árbol.");
    }
  }

  async function getDistances() {
    getPeopleDistances()
      .then((people) => {
        console.log(people);
        setComparaciones(people);
      })
      .catch((err) => {
        console.log("El error obtenido fue: ", err);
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
              Revisa las coincidencias potenciales entre personas y decide si
              unificarlas o descartarlas.
            </p>
          </div>
        </div>
      </header>

      {/* Buscador */}
      <Card className="ml-5 mr-5 mt-5">
        <CardContent className="flex flex-col md:flex-row gap-2 items-center">
          <Input
            placeholder="Buscar comparaciones por nombre..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSearch} className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Buscar
          </Button>
        </CardContent>
      </Card>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        {filtradas.length === 0 ? (
          <p className="text-gray-500">No se encontraron coincidencias.</p>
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

                      {/* Botón árbol A */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleVerArbol(c.personA.id)}
                      >
                        <TreePine className="h-5 w-5" />
                      </Button>
                    </div>

                    <span className="opacity-60">↔</span>

                    {/* PERSONA B */}
                    <div className="flex items-center gap-2">
                      <span>
                        {c.personB.first_name} {c.personB.last_name}
                      </span>

                      {/* Botón árbol B */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleVerArbol(c.personB.id)}
                      >
                        <TreePine className="h-5 w-5" />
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

              {/* Botones de acción */}
              <CardFooter className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  className="border-gray-300 text-gray-700 hover:bg-gray-400"
                  onClick={() => handleCancelar(c.id)}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => handleUnificar(c.id)}
                >
                  Unificar
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </main>
    </div>
  );
}
