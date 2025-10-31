import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, User, Calendar, MapPin } from "lucide-react";
import Link from "next/link";

// Mock data for demonstration - in real app this would come from database
const mockPeople = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    firstName: "John",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1920-05-15",
    birthPlace: "New York, NY",
    deathDate: "1995-12-03",
    deathPlace: "Boston, MA",
    isLiving: false,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    firstName: "Mary",
    lastName: "Johnson",
    gender: "Female",
    birthDate: "1925-08-22",
    birthPlace: "Boston, MA",
    deathDate: "2010-03-18",
    deathPlace: "Boston, MA",
    isLiving: false,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    firstName: "Robert",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1950-03-10",
    birthPlace: "Boston, MA",
    isLiving: true,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440004",
    firstName: "Susan",
    lastName: "Davis",
    gender: "Female",
    birthDate: "1952-11-05",
    birthPlace: "Chicago, IL",
    isLiving: true,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440005",
    firstName: "Michael",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1975-07-20",
    birthPlace: "Boston, MA",
    isLiving: true,
  },
];

export default function PeoplePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Gestión de Personas
              </h1>
              <p className="text-muted-foreground mt-1">
                Administrá los individuos en tus árboles genealógicos
              </p>
            </div>
            <Button className="gap-2" asChild>
              <Link href="/people/new">
                <Plus className="h-4 w-4" />
                Agregar Persona
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Búsqueda y Filtros */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar Personas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Nombre
                </label>
                <Input placeholder="Ingresá el nombre..." />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Apellido
                </label>
                <Input placeholder="Ingresá el apellido..." />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Lugar de nacimiento
                </label>
                <Input placeholder="Ingresá el lugar de nacimiento..." />
              </div>
            </div>
            <div className="flex gap-4 mt-4">
              <Button>Buscar</Button>
              <Button variant="outline">Limpiar Filtros</Button>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Personas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockPeople.map((person) => (
            <Card
              key={person.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        {person.firstName} {person.lastName}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant={person.isLiving ? "default" : "secondary"}
                        >
                          {person.isLiving ? "Vivo" : "Fallecido"}
                        </Badge>
                        <Badge variant="outline">{person.gender}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {person.birthDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Nacido:{" "}
                        {new Date(person.birthDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {person.birthPlace && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{person.birthPlace}</span>
                    </div>
                  )}
                  {person.deathDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Fallecido:{" "}
                        {new Date(person.deathDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/people/${person.id}`}>Ver Detalles</Link>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/people/${person.id}/edit`}>Editar</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Estado Vacío */}
        {mockPeople.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="mb-2">No se encontraron personas</CardTitle>
              <CardDescription className="mb-4">
                Comenzá a construir tu árbol genealógico agregando tu primera
                persona.
              </CardDescription>
              <Button asChild>
                <Link href="/people/new">Agregar primera persona</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
