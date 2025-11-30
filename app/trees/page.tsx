"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, TreePine, Eye, ArrowLeft, Trash } from "lucide-react";
import Link from "next/link";
import { fetchTrees } from "../services/get-trees";
import { useEffect, useState } from "react";
import Loading from "../components/Loading";
import { deleteTree } from "../services/delete-tree";

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("es-ES");
}

export default function TreesPage() {
  const [trees, setTrees] = useState<any[]>([]);

  const getTrees = () => {
    fetchTrees()
      .then((data) => {
        const formatted = data.map((tree: any) => ({
          id: tree.id,
          name: tree.name,
          description: tree.description,
          rootPersonId: tree.root_person_id,
          isPublic: tree.is_public,
          createdAt: formatDate(tree.created_at),
          updatedAt: formatDate(tree.updated_at),

          creatorName: tree.creator_name || "Desconocido",
          creatorEmail: tree.creator_email || "Desconocido",

          peopleCount: tree.total_people,
          generationsCount: tree.total_generations,
        }));

        setTrees(formatted);
        console.log("Trees", data);
      })
      .catch((err) => console.log(err));
  };

  function handleDeleteTree(treeId: string) {
    deleteTree(treeId).then((data) => {
      setTrees((prev) =>
        prev.filter(
          (item) => !(item.id === data)
        )
      );
    }).catch((err) => {
      console.error("El error obtenido fue: ", err);
      alert("Error al eliminar árbol.");
    });
  }

  useEffect(() => {
    getTrees();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Árboles Familiares
              </h1>
              <p className="text-muted-foreground mt-1">
                Gestioná y mirá tus árboles genealógicos
              </p>
            </div>
            <div className="flex items-center" style={{ gap: "10px" }}>
              <Button size="lg" variant="outline" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Volver
                </Link>
              </Button>
              <Button className="gap-2" asChild>
                <Link href="/trees/new">
                  <Plus className="h-4 w-4" />
                  Crear Árbol Nuevo
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Árboles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trees.map((tree) => (
            <Card key={tree.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <TreePine className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{tree.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant={tree.isPublic ? "default" : "secondary"}
                        >
                          {tree.isPublic ? "Público" : "Privado"}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Creado por: {tree.creatorEmail}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  {tree.description}
                </CardDescription>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {tree.peopleCount}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Personas
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {tree.generationsCount}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Generaciones
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground mb-4">
                  Última actualización: {tree.updatedAt}
                </div>

                <div className="flex gap-2">
                  <Button size="sm" asChild>
                    <Link
                      href={`/trees/${tree.id}`}
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      Ver Árbol
                    </Link>
                  </Button>
                  <Button size="sm" asChild variant="destructive" style={{
                    cursor: "pointer",
                  }} onClick={() => {handleDeleteTree(tree.id)}}>
                    <div>
                      <Trash className="h-3 w-3" />
                      Eliminar árbol
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Si no hay árboles */}
        {trees.length === 0 && <Loading></Loading>}
      </div>
    </div>
  );
}
