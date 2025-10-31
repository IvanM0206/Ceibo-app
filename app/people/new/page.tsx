import { PersonForm } from "@/components/person-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewPersonPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/people" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver a Personas
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Agregar nueva persona
              </h1>
              <p className="text-muted-foreground mt-1">
                Creá un nuevo registro de persona para tu árbol genealógico
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Información de la persona</CardTitle>
              <CardDescription>
                Completá los datos a continuación para crear un nuevo registro
                de persona. Los campos obligatorios están marcados con un
                asterisco.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PersonForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
