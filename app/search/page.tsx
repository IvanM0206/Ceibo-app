"use client";

import { useState } from "react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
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
import { Checkbox } from "@/components/ui/checkbox";
import { SearchResults } from "@/components/search-results";
import { Search, ArrowLeft, ChevronDown } from "lucide-react";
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
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [searchResults, setSearchResults] = useState([]);

  const handleFilterChange = (
    key: keyof SearchFilters,
    value: string | string[]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearch = async () => {
    setHasSearched(true);
    try {
      setIsLoading(true);
      const data = await searchPeople(filters);
      setSearchResults(data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMainSearchInput = (value: string) => {
    const parts = value.trim().split(" ");
    if (parts.length === 1) {
      setFilters((prev) => ({
        ...prev,
        firstName: value,
        lastName: "",
      }));
    } else {
      const first = parts[0];
      const last = parts.slice(1).join(" ");
      setFilters((prev) => ({
        ...prev,
        firstName: first,
        lastName: last,
      }));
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
              Buscá personas en todos los árboles genealógicos disponibles.
            </p>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Pestaña de Búsqueda */}
        {activeTab === "search" && (
          <div>
            {/* Barra de Búsqueda */}
            <Card className="mb-6">
              <CardContent className="flex flex-col md:flex-row gap-2 items-center">
                <Input
                  placeholder="Buscar por nombre o apellido..."
                  value={`${filters.firstName}${
                    filters.lastName ? " " + filters.lastName : ""
                  }`}
                  onChange={(e) => handleMainSearchInput(e.target.value)}
                  className="flex-1 border-1"
                  style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                  <div>
                    <Label>Apellido</Label>
                    <Input
                      value={filters.lastName}
                      onChange={(e) =>
                        handleFilterChange("lastName", e.target.value)
                      }
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                  {/* Fallecimiento */}
                  <div>
                    <Label>Lugar de Fallecimiento</Label>
                    <Input
                      value={filters.deathPlace}
                      onChange={(e) =>
                        handleFilterChange("deathPlace", e.target.value)
                      }
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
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
                      className="border-1"
                      style={{ borderColor: "oklch(55% .15 200)" }}
                    />
                  </div>
                  {/* Otros Filtros */}
                  <div>
                    <Label>Género</Label>
                    <Select
                      value={filters.gender}
                      onValueChange={(v) => handleFilterChange("gender", v)}
                    >
                      <SelectTrigger
                        className="border-1"
                        style={{ borderColor: "oklch(55% .15 200)" }}
                      >
                        <SelectValue placeholder="Cualquier género" />
                      </SelectTrigger>
                      <SelectContent
                        className="border-1"
                        style={{ borderColor: "oklch(55% .15 200)" }}
                      >
                        <SelectItem value="any">Cualquiera</SelectItem>
                        <SelectItem value="Male">Masculino</SelectItem>
                        <SelectItem value="Female">Femenino</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Estado</Label>
                    <Select
                      value={filters.isLiving}
                      onValueChange={(v) => handleFilterChange("isLiving", v)}
                    >
                      <SelectTrigger
                        className="border-1"
                        style={{ borderColor: "oklch(55% .15 200)" }}
                      >
                        <SelectValue placeholder="Cualquiera" />
                      </SelectTrigger>
                      <SelectContent
                        className="border-1"
                        style={{ borderColor: "oklch(55% .15 200)" }}
                      >
                        <SelectItem value="any">Cualquiera</SelectItem>
                        <SelectItem value="true">Vivo</SelectItem>
                        <SelectItem value="false">Fallecido</SelectItem>
                      </SelectContent>
                    </Select>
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
      </div>
    </div>
  );
}
