"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TreeComparison } from "@/components/tree-comparison";
import { SimilarityAnalysis } from "@/components/similarity-analysis";
import { TriangulationTools } from "@/components/triangulation-tools";
import {
  GitCompare,
  Users,
  MapPin,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export default function ComparePage() {
  const [selectedTrees, setSelectedTrees] = useState<string[]>([]);
  const [comparisonResults, setComparisonResults] = useState<any>(null);
  const [isComparing, setIsComparing] = useState(false);

  // Mock data for available trees
  const availableTrees = [
    { id: "1", name: "Smith Family Tree", people: 45, generations: 4 },
    { id: "2", name: "Johnson Lineage", people: 32, generations: 3 },
    { id: "3", name: "Williams Heritage", people: 67, generations: 5 },
    { id: "4", name: "Brown Ancestry", people: 28, generations: 3 },
  ];

  const handleCompare = async () => {
    if (selectedTrees.length < 2) return;

    setIsComparing(true);
    // Simulate comparison process
    setTimeout(() => {
      setComparisonResults({
        matches: 12,
        possibleMatches: 8,
        sharedSurnames: ["Smith", "Johnson", "Williams"],
        commonLocations: ["New York", "Pennsylvania", "Ohio"],
        timeOverlap: "1850-1920",
        confidence: 85,
      });
      setIsComparing(false);
    }, 2000);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Herramientas de comparación de árboles
        </h1>
        <p className="text-slate-600">
          Compará árboles genealógicos para encontrar similitudes, identificar
          posibles coincidencias y triangular relaciones.
        </p>
      </div>

      <div className="grid gap-6">
        {/* Selección de árboles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-cyan-600" />
              Seleccionar árboles para comparar
            </CardTitle>
            <CardDescription>
              Elegí 2 o más árboles familiares para analizarlos en busca de
              similitudes y posibles conexiones.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {availableTrees.map((tree) => (
                <div
                  key={tree.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedTrees.includes(tree.id)
                      ? "border-cyan-500 bg-cyan-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  onClick={() => {
                    setSelectedTrees((prev) =>
                      prev.includes(tree.id)
                        ? prev.filter((id) => id !== tree.id)
                        : [...prev, tree.id]
                    );
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-slate-900">
                      {tree.name}
                    </h3>
                    {selectedTrees.includes(tree.id) && (
                      <CheckCircle className="h-5 w-5 text-cyan-600" />
                    )}
                  </div>
                  <div className="flex gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {tree.people} personas
                    </span>
                    <span>{tree.generations} generaciones</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Button
                onClick={handleCompare}
                disabled={selectedTrees.length < 2 || isComparing}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                {isComparing
                  ? "Comparando..."
                  : "Comparar árboles seleccionados"}
              </Button>
              <span className="text-sm text-slate-600">
                {selectedTrees.length} árbol
                {selectedTrees.length !== 1 ? "es" : ""} seleccionado
                {selectedTrees.length !== 1 ? "s" : ""}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Progreso de comparación */}
        {isComparing && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Analizando árboles...
                  </span>
                  <span className="text-sm text-slate-600">75%</span>
                </div>
                <Progress value={75} className="h-2" />
                <p className="text-sm text-slate-600">
                  Comparando nombres, fechas, ubicaciones y relaciones...
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultados de la comparación */}
        {comparisonResults && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Resumen</TabsTrigger>
              <TabsTrigger value="matches">Coincidencias</TabsTrigger>
              <TabsTrigger value="analysis">Análisis</TabsTrigger>
              <TabsTrigger value="triangulation">Triangulación</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-emerald-600">
                          {comparisonResults.matches}
                        </p>
                        <p className="text-sm text-slate-600">
                          Coincidencias confirmadas
                        </p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-emerald-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-amber-600">
                          {comparisonResults.possibleMatches}
                        </p>
                        <p className="text-sm text-slate-600">
                          Coincidencias posibles
                        </p>
                      </div>
                      <AlertTriangle className="h-8 w-8 text-amber-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-cyan-600">
                          {comparisonResults.sharedSurnames.length}
                        </p>
                        <p className="text-sm text-slate-600">
                          Apellidos compartidos
                        </p>
                      </div>
                      <Users className="h-8 w-8 text-cyan-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-purple-600">
                          {comparisonResults.confidence}%
                        </p>
                        <p className="text-sm text-slate-600">
                          Nivel de confianza
                        </p>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <span className="text-purple-600 font-bold text-sm">
                          %
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Apellidos compartidos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {comparisonResults.sharedSurnames.map(
                        (surname: string) => (
                          <Badge key={surname} variant="secondary">
                            {surname}
                          </Badge>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Ubicaciones comunes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {comparisonResults.commonLocations.map(
                        (location: string) => (
                          <div
                            key={location}
                            className="flex items-center gap-2"
                          >
                            <MapPin className="h-4 w-4 text-slate-400" />
                            <span>{location}</span>
                          </div>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="matches">
              <TreeComparison
                trees={selectedTrees}
                matches={comparisonResults.matches}
              />
            </TabsContent>

            <TabsContent value="analysis">
              <SimilarityAnalysis results={comparisonResults} />
            </TabsContent>

            <TabsContent value="triangulation">
              <TriangulationTools trees={selectedTrees} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
