"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { SearchResults } from "@/components/search-results";
import { DuplicateDetection } from "@/components/duplicate-detection";
import { SavedSearches } from "@/components/saved-searches";
import {
  Search,
  Filter,
  BookmarkPlus,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { searchPeople } from "../services/get-people";
import Loading from "../components/Loading";

interface SearchFilters {
  firstName?: string;
  lastName?: string;
  birthPlace?: string;
  birthDateFrom?: string;
  birthDateTo?: string;
  deathPlace?: string;
  deathDateFrom?: string;
  deathDateTo?: string;
  gender?: string;
  isLiving?: string;
}

export default function SearchPage() {
  const [activeTab, setActiveTab] = useState<"search" | "duplicates" | "saved">(
    "search"
  );
  const [filters, setFilters] = useState<SearchFilters>({
    firstName: "",
    lastName: "",
    birthPlace: "",
    birthDateFrom: undefined,
    birthDateTo: undefined,
    deathPlace: "",
    deathDateFrom: undefined,
    deathDateTo: undefined,
    gender: "any",
    isLiving: "any",
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const handleFilterChange = (
    key: keyof SearchFilters,
    value: string | string[]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearch = async () => {
    setHasSearched(true);
    console.log("Searching with filters:", filters);
    try {
      setIsLoading(true);
      const data = await searchPeople(filters);
      setSearchResults(data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const clearFilters = () => {
    setFilters({
      firstName: "",
      lastName: "",
      birthPlace: "",
      birthDateFrom: "",
      birthDateTo: "",
      deathPlace: "",
      deathDateFrom: "",
      deathDateTo: "",
      gender: "cualquiera",
      isLiving: "cualquiera",
    });
    setHasSearched(false);
    setShowAdvanced(false);
  };

  const saveSearch = () => {
    console.log("Saving search:", filters);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver al Inicio
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Búsqueda Avanzada
            </h1>
            <p className="text-muted-foreground mt-1">
              Busca personas en todos los árboles genealógicos e identifica
              duplicados
            </p>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Navegación de Pestañas */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant={activeTab === "search" ? "default" : "ghost"}
            onClick={() => setActiveTab("search")}
            className="gap-2"
          >
            <Search className="h-4 w-4" />
            Buscar Personas
          </Button>
          <Button
            variant={activeTab === "duplicates" ? "default" : "ghost"}
            onClick={() => setActiveTab("duplicates")}
            className="gap-2"
          >
            Buscar Duplicados
          </Button>
          <Button
            variant={activeTab === "saved" ? "default" : "ghost"}
            onClick={() => setActiveTab("saved")}
            className="gap-2"
          >
            Búsquedas Guardadas
          </Button>
        </div>

        {/* Pestaña de Búsqueda */}
        {activeTab === "search" && (
          <div>
            {/* Barra de Búsqueda */}
            <Card className="mb-6">
              <CardContent className="flex flex-col md:flex-row gap-2 items-center">
                <Input
                  placeholder="Buscar por nombre o apellido..."
                  value={filters.firstName} // podrías combinar firstName y lastName o usar otro estado para el input principal
                  onChange={(e) =>
                    handleFilterChange("firstName", e.target.value)
                  }
                  className="flex-1"
                />
                <Button
                  onClick={handleSearch}
                  className="flex items-center gap-2"
                >
                  <Search className="h-4 w-4" />
                  Buscar
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2"
                >
                  Filtros
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showAdvanced ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              </CardContent>

              {/* Filtros Avanzados */}
              {showAdvanced && (
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {/* Nombre */}
                  <div>
                    <Label>Nombre</Label>
                    <Input
                      value={filters.firstName}
                      onChange={(e) =>
                        handleFilterChange("firstName", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>Apellido</Label>
                    <Input
                      value={filters.lastName}
                      onChange={(e) =>
                        handleFilterChange("lastName", e.target.value)
                      }
                    />
                  </div>
                  {/* Información de Nacimiento */}
                  <div>
                    <Label>Lugar de Nacimiento</Label>
                    <Input
                      value={filters.birthPlace}
                      onChange={(e) =>
                        handleFilterChange("birthPlace", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>Fecha de Nacimiento Desde</Label>
                    <Input
                      type="date"
                      value={filters.birthDateFrom}
                      onChange={(e) =>
                        handleFilterChange("birthDateFrom", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>Fecha de Nacimiento Hasta</Label>
                    <Input
                      type="date"
                      value={filters.birthDateTo}
                      onChange={(e) =>
                        handleFilterChange("birthDateTo", e.target.value)
                      }
                    />
                  </div>
                  {/* Información de Fallecimiento */}
                  <div>
                    <Label>Lugar de Fallecimiento</Label>
                    <Input
                      value={filters.deathPlace}
                      onChange={(e) =>
                        handleFilterChange("deathPlace", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>Fecha de Fallecimiento Desde</Label>
                    <Input
                      type="date"
                      value={filters.deathDateFrom}
                      onChange={(e) =>
                        handleFilterChange("deathDateFrom", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>Fecha de Fallecimiento Hasta</Label>
                    <Input
                      type="date"
                      value={filters.deathDateTo}
                      onChange={(e) =>
                        handleFilterChange("deathDateTo", e.target.value)
                      }
                    />
                  </div>
                  {/* Otros Filtros */}
                  <div>
                    <Label>Género</Label>
                    <Select
                      value={filters.gender}
                      onValueChange={(v) => handleFilterChange("gender", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Cualquier género" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Cualquiera</SelectItem>
                        <SelectItem value="Male">Masculino</SelectItem>
                        <SelectItem value="Female">Femenino</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Estado Vital</Label>
                    <Select
                      value={filters.isLiving}
                      onValueChange={(v) => handleFilterChange("isLiving", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Cualquiera" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Cualquiera</SelectItem>
                        <SelectItem value="true">Vivo</SelectItem>
                        <SelectItem value="false">Fallecido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Árboles */}
                  <div className="md:col-span-3">
                    <Label>Buscar en Árboles</Label>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <Checkbox id="all-trees" defaultChecked />
                      <Label htmlFor="all-trees">Todos los Árboles</Label>
                      <Checkbox id="smith-tree" />
                      <Label htmlFor="smith-tree">Árbol Familiar Smith</Label>
                      <Checkbox id="johnson-tree" />
                      <Label htmlFor="johnson-tree">
                        Árbol Familiar Johnson
                      </Label>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Resultados */}
            {hasSearched && !isLoading && (
              <div className="mt-6">
                <SearchResults
                  filters={filters}
                  hasSearched={hasSearched}
                  results={searchResults}
                />
              </div>
            )}

            {isLoading && <Loading></Loading>}

            {!hasSearched && (
              <Card className="text-center py-12">
                <CardContent>
                  <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <CardTitle className="mb-2">Listo para Buscar</CardTitle>
                  <p className="text-muted-foreground">
                    Usá los filtros de arriba para buscar personas en nuestra
                    base de datos. Podés buscar por nombre, fechas, lugares y
                    otros criterios.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "duplicates" && <DuplicateDetection />}
        {activeTab === "saved" && <SavedSearches />}
      </div>
    </div>
  );
}
