"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, TreePine, Eye, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { getTreeOfPerson } from "@/app/services/get-trees";

interface SearchResultsProps {
  filters: any;
  hasSearched: boolean;
  results: any[];
}

export function SearchResults({
  filters,
  hasSearched,
  results,
}: SearchResultsProps) {
  const filteredResults = hasSearched ? results : [];
  const router = useRouter();
  const [loadingPersonId, setLoadingPersonId] = useState<string | null>(null);

  const handleViewTree = async (personId: string) => {
    setLoadingPersonId(personId);
    try {
      const treeData = await getTreeOfPerson(personId);
      if (treeData && treeData.tree_id) {
        router.push(`/trees/${treeData.tree_id}`);
      } else {
        console.error("No tree found for person:", personId);
        setLoadingPersonId(null);
      }
    } catch (error) {
      console.error(`Error fetching tree for person ${personId}:`, error);
      setLoadingPersonId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Resultados de Búsqueda
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Se encontraron {filteredResults.length} personas que coinciden
                con tus criterios
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Active Filters */}
      {(filters.firstName || filters.lastName || filters.birthPlace) && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-foreground">
                Filtros activos:
              </span>
              {filters.firstName && (
                <Badge variant="secondary">Nombre: {filters.firstName}</Badge>
              )}
              {filters.lastName && (
                <Badge variant="secondary">Apellido: {filters.lastName}</Badge>
              )}
              {filters.birthPlace && (
                <Badge variant="secondary">
                  Lugar de nacimiento: {filters.birthPlace}
                </Badge>
              )}
              {filters.gender && (
                <Badge variant="secondary">
                  Género:{" "}
                  {filters.gender === "Male"
                    ? "Masculino"
                    : filters.gender === "Female"
                    ? "Femenino"
                    : filters.gender === "any"
                    ? "Cualquiera"
                    : filters.gender}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      <div className="space-y-4">
        {filteredResults.map((person) => (
          <Card key={person.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">
                        {person.first_name} {person.last_name}
                      </h3>
                      <Badge
                        variant={person.is_living ? "default" : "secondary"}
                      >
                        {person.isLiving ? "Vivo" : "Fallecido"}
                      </Badge>
                      {person.gender && (
                        <Badge variant="outline">
                          {person.gender === "Male"
                            ? "Masculino"
                            : person.gender === "Female"
                            ? "Femenino"
                            : "Otro/Desconocido"}
                        </Badge>
                      )}
                      {person.matchScore && (
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span className="text-xs text-muted-foreground">
                            {person.matchScore}% coincidencia
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 mb-3">
                      {person.birth_date && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Nacido:{" "}
                            {new Date(person.birth_date).toLocaleDateString()}
                          </span>
                          {person.birth_place && (
                            <span>en {person.birth_place}</span>
                          )}
                        </div>
                      )}
                      {person.death_date && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Fallecido:{" "}
                            {new Date(person.death_date).toLocaleDateString()}
                          </span>
                          {person.death_place && (
                            <span>en {person.death_place}</span>
                          )}
                        </div>
                      )}
                      {person.treeName && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <TreePine className="h-4 w-4" />
                          <span>De: {person.treeName}</span>
                        </div>
                      )}
                    </div>

                    {person.matchReasons && person.matchReasons.length > 0 && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs text-muted-foreground">
                          Razones de coincidencia:
                        </span>
                        {person.matchReasons.map(
                          (reason: string, index: number) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="text-xs"
                            >
                              {reason}
                            </Badge>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewTree(person.id)}
                    disabled={loadingPersonId === person.id}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    {loadingPersonId === person.id ? "Cargando..." : "Ver"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sin Resultados */}
      {filteredResults.length === 0 && hasSearched && (
        <Card className="text-center py-12">
          <CardContent>
            <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">No se encontraron resultados</CardTitle>
            <p className="text-muted-foreground mb-4">
              No hay personas que coincidan con tus criterios de búsqueda
              actuales. Intenta ajustar tus filtros o ampliar tus términos de
              búsqueda.
            </p>
            <Button variant="outline" className="bg-transparent">
              Limpiar Todos los Filtros
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
