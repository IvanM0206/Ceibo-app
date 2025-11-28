"use client";

import { StrictMode, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Loading from "@/app/components/Loading";
import TreeGraph from "../../components/TreeGraph.jsx";
import { getTreeData } from "../../services/get-trees";
import { useRouter } from "next/navigation";

interface TreePageClientProps {
  id: string;
}

export default function TreePageClient({ id }: TreePageClientProps) {
  const [baseTreeData, setBaseTreeData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      if (!id) {
        setError("No se proporcionó un ID de árbol");
        return;
      }

      try {
        const data = await getTreeData(id);
        if (isMounted && data) {
          const transformedData = {
            id: data.id,
            name: data.name,
            description: data.description,
            rootPersonId: data.root_person_id,
            isPublic: data.is_public,
            peopleCount: data.total_people ?? 0,
            generationsCount: data.total_generations ?? 1,
          };
          setBaseTreeData(transformedData);
          setError(null);
        } else if (isMounted) {
          setError("No se encontraron datos del árbol");
        }
      } catch (err) {
        console.error("Error:", err);
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Error al cargar el árbol"
          );
        }
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    // Guardamos el estado previo del body
    const prev = document.body.style.overflow;

    return () => {
      document.body.style.overflow = prev || "auto";
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                asChild
                style={{
                  cursor: "pointer"
                }}
                onClick={() => {
                  window.location.href = "/trees";
                }}
                className="flex items-center gap-2"
              >
                <div>
                  <ArrowLeft className="h-4 w-4" />
                  Volver
                </div>
              </Button>

              {error ? (
                <div className="text-red-500">
                  <p>Error: {error}</p>
                  <p className="text-sm text-muted-foreground">
                    ID recibido: {id || "ninguno"}
                  </p>
                </div>
              ) : baseTreeData ? (
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    {baseTreeData.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={baseTreeData.isPublic ? "default" : "secondary"}
                    >
                      {baseTreeData.isPublic ? "Público" : "Privado"}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {baseTreeData.peopleCount}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Personas
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {baseTreeData.generationsCount}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Generaciones
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>Cargando... (ID: {id || "ninguno"})</div>
              )}
            </div>

            <div className="flex items-center gap-2"></div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div className="flex flex-1 overflow-hidden">
        {baseTreeData ? (
          <>
            {/* Visualización */}
            <div className="flex-1 relative">
              <TreeGraph treeId={id} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Loading />
          </div>
        )}
      </div>
    </div>
  );
}
