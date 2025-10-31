import { GedcomImporter } from "@/app/components/GedcomImporter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";

// Mock import history data
const mockImportHistory = [
  {
    id: "1",
    filename: "smith_family.ged",
    treeId: "660e8400-e29b-41d4-a716-446655440001",
    treeName: "Smith Family Tree",
    importDate: "2024-01-20T14:30:00Z",
    peopleImported: 45,
    relationshipsImported: 38,
    status: "completed" as const,
  },
  {
    id: "2",
    filename: "johnson_lineage.ged",
    treeId: "660e8400-e29b-41d4-a716-446655440002",
    treeName: "Johnson Family Tree",
    importDate: "2024-01-18T09:15:00Z",
    peopleImported: 23,
    relationshipsImported: 19,
    status: "completed" as const,
  },
  {
    id: "3",
    filename: "incomplete_tree.ged",
    treeId: null,
    treeName: null,
    importDate: "2024-01-15T16:45:00Z",
    peopleImported: 0,
    relationshipsImported: 0,
    status: "failed" as const,
    errorMessage: "Invalid GEDCOM format: Missing required header information",
  },
];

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
          {/* Sección de Importación */}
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

            {/* Historial de importaciones */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Historial de importaciones
                </CardTitle>
                <CardDescription>
                  Consultá tus importaciones GEDCOM anteriores y su estado
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockImportHistory.map((importRecord) => (
                    <div
                      key={importRecord.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">
                            {importRecord.filename}
                          </div>
                          {importRecord.treeName && (
                            <div className="text-sm text-muted-foreground">
                              → {importRecord.treeName}
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground">
                            {new Date(importRecord.importDate).toLocaleString()}
                          </div>
                          {importRecord.errorMessage && (
                            <div className="text-xs text-destructive mt-1">
                              {importRecord.errorMessage}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right text-sm">
                          {importRecord.status === "completed" && (
                            <>
                              <div className="text-foreground">
                                {importRecord.peopleImported} personas
                              </div>
                              <div className="text-muted-foreground">
                                {importRecord.relationshipsImported} relaciones
                              </div>
                            </>
                          )}
                        </div>
                        <Badge
                          variant={
                            importRecord.status === "completed"
                              ? "default"
                              : importRecord.status === "failed"
                              ? "destructive"
                              : "secondary"
                          }
                          className="flex items-center gap-1"
                        >
                          {importRecord.status === "completed" && (
                            <CheckCircle className="h-3 w-3" />
                          )}
                          {importRecord.status === "failed" && (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          {importRecord.status.charAt(0).toUpperCase() +
                            importRecord.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Barra lateral informativa */}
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

            <Card>
              <CardHeader>
                <CardTitle>Opciones de exportación</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Exportá tus árboles genealógicos al formato GEDCOM para
                  compartirlos con otros programas o familiares.
                </p>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  asChild
                >
                  <Link href="/export">Exportar árboles</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>¿Necesitás ayuda?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  ¿Tenés problemas con la importación GEDCOM? Consultá la guía
                  de ayuda o contactá al soporte técnico.
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Ver guía de ayuda
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Contactar soporte
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
