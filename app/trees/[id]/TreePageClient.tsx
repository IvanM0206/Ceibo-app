"use client";

import { StrictMode, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Loading from "@/app/components/Loading";
import TreeGraph from "../../components/TreeGraph.jsx";
import { getTreeData } from "../../services/get-trees";

export default function TreePageClient() {
  const params = useParams();
  const idParam = params.id;
  const id =
    typeof idParam === "string" ? idParam : Array.isArray(idParam) ? idParam[0] : undefined;

  const [baseTreeData, setBaseTreeData] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      if (!id) return; // don't call getTreeData until we have a string id
      try {
        const data = await getTreeData(id);
        if (isMounted && data) {
          setBaseTreeData(data);
        }
      } catch (err) {
        console.error("Error fetching tree data:", err);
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

  // CLEANUP: cuando este componente se DESMONTE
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
              <Button variant="ghost" size="sm" asChild>
                <Link href="/trees" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Volver
                </Link>
              </Button>

              {baseTreeData ? (
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    {baseTreeData.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={
                        baseTreeData.isPublic ? "default" : "secondary"
                      }
                    >
                      {baseTreeData.isPublic ? "Public" : "Private"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {baseTreeData.peopleCount} personas •{" "}
                      {baseTreeData.generationsCount} generaciones
                    </span>
                  </div>
                </div>
              ) : (
                <div>Cargando...</div>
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
            {/* Área del gráfico */}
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
