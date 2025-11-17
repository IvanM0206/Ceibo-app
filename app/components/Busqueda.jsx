'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";

export default function Busqueda() {
  const [nombreInput, setNombreInput] = useState("");
  const [apellidoInput, setApellidoInput] = useState("");
  const [anioInput, setAnioInput] = useState("");
  const [lugarInput, setLugarInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const buscarDatos = async () => {
    if (!nombreInput.trim() || !apellidoInput.trim()) {
      setError("Los campos Nombre y Apellido son obligatorios.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/scraping/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreInput,
          apellidoInput,
          anioInput,
          lugarInput,
        }),
      });

      const data = await res.json();
      const resultados = data.scrapedData?.records || [];

      router.push(
        `/resultados?data=${encodeURIComponent(JSON.stringify(resultados))}`
      );
    } catch (error) {
      console.error("Error:", error);
      setError("Ocurrió un error al realizar la búsqueda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Búsqueda Genealógica
            </h1>
            <p className="text-muted-foreground mt-1">
              Ingresá los datos de la persona que deseas buscar
            </p>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="container mx-auto px-4 py-10">
        <Card className="max-w-lg mx-auto shadow-md">
          <CardHeader>
            <CardTitle>Formulario de Búsqueda</CardTitle>
            <CardDescription>
              Los campos marcados con * son obligatorios.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
                {error}
              </p>
            )}

            <div>
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                placeholder="Ej: Juan"
                value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="apellido">Apellido *</Label>
              <Input
                id="apellido"
                placeholder="Ej: Pérez"
                value={apellidoInput}
                onChange={(e) => setApellidoInput(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="anio">Año (opcional)</Label>
              <Input
                id="anio"
                placeholder="Ej: 1920"
                value={anioInput}
                onChange={(e) => setAnioInput(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="lugar">Lugar (opcional)</Label>
              <Input
                id="lugar"
                placeholder="Ej: Buenos Aires"
                value={lugarInput}
                onChange={(e) => setLugarInput(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                onClick={buscarDatos}
                className="flex items-center justify-center gap-2 w-full sm:w-1/2"
              >
                <Search className="h-4 w-4" />
                {loading ? "Buscando..." : "Buscar"}
              </Button>

              <Button
                variant="outline"
                asChild
                className="w-full sm:w-1/2 flex items-center justify-center gap-2"
              >
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Volver 
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


