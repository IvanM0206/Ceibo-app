'use client';

import React from "react";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink, Search } from "lucide-react";

const ResultadosGenealogicos = ({ datos }) => {
  console.log("✅ Renderizando el nuevo componente ResultadosGenealogicos");

  const noResultados = !datos || datos.length === 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/busqueda" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver a la Búsqueda
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Resultados Genealógicos
            </h1>
            <p className="text-muted-foreground mt-1">
              {noResultados
                ? "No se encontraron registros."
                : "A continuación se muestran los resultados obtenidos."}
            </p>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="container mx-auto px-4 py-10">
        {noResultados ? (
          <Card className="text-center py-12">
            <CardContent>
              <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="mb-2">Sin Resultados</CardTitle>
              <CardDescription>
                No se encontraron registros para la búsqueda realizada.
              </CardDescription>
              <div className="mt-6">
                <Button asChild className="gap-2">
                  <Link href="/busqueda">
                    <ArrowLeft className="h-4 w-4" />
                    Volver a la Búsqueda
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {datos.map((registro, index) => (
              <Card
                key={index}
                className="border border-border shadow-sm hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-foreground">
                    {registro.nombre || "Nombre desconocido"}
                  </CardTitle>
                  <CardDescription>
                    {registro.coleccion && (
                      <span className="block">
                        <strong>Colección:</strong> {registro.coleccion}
                      </span>
                    )}
                    <span className="block">
                      <strong>Tipo:</strong>{" "}
                      {registro.es_gratuito ? "Gratuito" : "Pago"}
                    </span>
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  {registro.eventos && registro.eventos.length > 0 && (
                    <div className="mb-4">
                      <p className="font-medium text-foreground mb-2">Eventos:</p>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        {registro.eventos.map((evento, i) => (
                          <li key={i}>
                            <span className="font-medium text-foreground">
                              {evento.label}:
                            </span>{" "}
                            {evento.value}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {registro.enlace_directo !== "PAGO" ? (
                    <Button
                      asChild
                      className="flex items-center gap-2 mt-2"
                    >
                      <a
                        href={registro.enlace_directo}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Ver Registro
                      </a>
                    </Button>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-3 italic">
                      Este registro pertenece a una colección de pago.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-center pt-6">
              <Button asChild variant="outline" className="gap-2">
                <Link href="/busqueda">
                  <ArrowLeft className="h-4 w-4" />
                  Volver a la Búsqueda
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultadosGenealogicos;
