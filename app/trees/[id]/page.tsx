"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Share, Download } from "lucide-react";
import Link from "next/link";
import "./index.css";
import { StrictMode, use } from "react";
import TreeGraph from "../../components/TreeGraph.jsx";
import { useState, useEffect } from "react";
import { getTreeData } from "../../services/get-trees";

export default function TreeViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // id es el id del árbol
  interface TreeData {
    name: string;
    description: string;
    isPublic: boolean;
    peopleCount: number;
    generationsCount: number;
  }

  const [baseTreeData, setBaseTreeData] = useState<TreeData | null>(null);

  const { id } = use(params);
  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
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

  return (
    <StrictMode>
      <div className="min-h-screen flex flex-col bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/trees" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Trees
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
                        {baseTreeData.peopleCount} people •{" "}
                        {baseTreeData.generationsCount} generations
                      </span>
                    </div>
                  </div>
                ) : (
                  <div>Loading...</div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/trees/${id}/edit`}>
                    <Edit className="h-4 w-4 mr-2 text-white" />
                    Edit Tree
                  </Link>
                </Button>
              </div>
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

              {/* Sidebar */}
              <div className="w-80 border-l border-border bg-card p-6 overflow-y-auto">
                <Card>
                  <CardHeader>
                    <CardTitle>Tree Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Description
                      </label>
                      <p className="text-foreground">
                        {baseTreeData.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">
                          People
                        </label>
                        <p className="text-2xl font-bold text-primary">
                          {baseTreeData.peopleCount}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">
                          Generations
                        </label>
                        <p className="text-2xl font-bold text-primary">
                          {baseTreeData.generationsCount}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent"
                      >
                        Add Person to Tree
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent"
                      >
                        Import GEDCOM
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent"
                      >
                        Tree Statistics
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Legend */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Legend</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-primary rounded"></div>
                      <span className="text-sm">Male</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-secondary rounded"></div>
                      <span className="text-sm">Female</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-muted rounded"></div>
                      <span className="text-sm">Unknown Gender</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-0.5 bg-foreground"></div>
                      <span className="text-sm">Parent-Child</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-0.5 bg-foreground border-t-2 border-dashed"></div>
                      <span className="text-sm">Marriage</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Loading tree data...</p>
            </div>
          )}
        </div>
      </div>
    </StrictMode>
  );
}
