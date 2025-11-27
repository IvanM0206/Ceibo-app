import { GedcomImporter } from "@/app/components/GedcomImporter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Upload } from "lucide-react";
import Link from "next/link";

export default function ImportPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Importar GEDCOM
              </h1>
              <p className="text-muted-foreground mt-1">
                Importá árboles genealógicos existentes desde archivos GEDCOM
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Importación */}
          <div className="lg:col-span-2">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Importar archivo GEDCOM
                </CardTitle>
                <CardDescription>
                  Subí un archivo GEDCOM (.ged) para crear o actualizar
                  automáticamente tu árbol genealógico. GEDCOM es el formato
                  estándar usado por la mayoría del software genealógico.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GedcomImporter />
              </CardContent>
            </Card>
          </div>

          {/* Barra lateral*/}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Acerca de GEDCOM</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    ¿Qué es GEDCOM?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    GEDCOM (GEnealogical Data COMmunication) es un formato
                    estándar para intercambiar datos genealógicos entre
                    distintos programas de árboles familiares.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Datos compatibles
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Registros individuales (nombres, fechas, lugares)</li>
                    <li>• Relaciones familiares (padres, hijos, cónyuges)</li>
                    <li>• Eventos vitales (nacimiento, muerte, matrimonio)</li>
                    <li>• Fuentes y citas</li>
                    <li>• Notas e información adicional</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Requisitos del archivo
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Extensión del archivo: .ged</li>
                    <li>• Tamaño máximo: 50MB</li>
                    <li>• Versión GEDCOM 5.5 o superior</li>
                    <li>• Codificación UTF-8 o ANSI</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
