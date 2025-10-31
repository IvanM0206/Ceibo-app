import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, TreePine, Settings } from "lucide-react";
import Link from "next/link";

// Mock family trees data
const mockTrees = [
  {
    id: "660e8400-e29b-41d4-a716-446655440001",
    name: "Smith Family Tree",
    description: "The Smith family genealogy spanning four generations",
    peopleCount: 8,
    generationsCount: 4,
    isPublic: true,
    lastUpdated: "2024-01-20T14:45:00Z",
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440002",
    name: "Johnson Family Tree",
    description: "Johnson family lineage from Ireland",
    peopleCount: 12,
    generationsCount: 5,
    isPublic: false,
    lastUpdated: "2024-01-18T16:20:00Z",
  },
];

export default function ExportPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/import" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver a Importar
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Exportar Árboles Familiares
              </h1>
              <p className="text-muted-foreground mt-1">
                Exportá tus árboles familiares al formato GEDCOM
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sección de exportación */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selección de árboles */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TreePine className="h-5 w-5" />
                  Seleccionar árboles a exportar
                </CardTitle>
                <CardDescription>
                  Elegí qué árboles familiares querés exportar al formato GEDCOM
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTrees.map((tree) => (
                    <div
                      key={tree.id}
                      className="flex items-center space-x-4 p-4 border border-border rounded-lg"
                    >
                      <Checkbox id={tree.id} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Label
                            htmlFor={tree.id}
                            className="font-medium text-foreground cursor-pointer"
                          >
                            {tree.name}
                          </Label>
                          <Badge
                            variant={tree.isPublic ? "default" : "secondary"}
                          >
                            {tree.isPublic ? "Público" : "Privado"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {tree.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{tree.peopleCount} personas</span>
                          <span>{tree.generationsCount} generaciones</span>
                          <span>
                            Actualizado el{" "}
                            {new Date(tree.lastUpdated).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Opciones de exportación */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Opciones de exportación
                </CardTitle>
                <CardDescription>
                  Configurá los ajustes de exportación GEDCOM
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Versión GEDCOM</Label>
                    <Select defaultValue="5.5.1">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5.5.1">
                          GEDCOM 5.5.1 (Recomendada)
                        </SelectItem>
                        <SelectItem value="5.5">GEDCOM 5.5</SelectItem>
                        <SelectItem value="7.0">GEDCOM 7.0 (Beta)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Codificación de caracteres</Label>
                    <Select defaultValue="utf8">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="utf8">
                          UTF-8 (Recomendada)
                        </SelectItem>
                        <SelectItem value="ansi">ANSI</SelectItem>
                        <SelectItem value="unicode">Unicode</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-medium">
                    Incluir en la exportación
                  </Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-living" defaultChecked />
                      <Label htmlFor="include-living">Personas vivas</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-sources" defaultChecked />
                      <Label htmlFor="include-sources">Fuentes y citas</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-notes" defaultChecked />
                      <Label htmlFor="include-notes">
                        Notas e información adicional
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-media" />
                      <Label htmlFor="include-media">
                        Archivos multimedia (fotos, documentos)
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-medium">
                    Opciones de privacidad
                  </Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="privatize-living" />
                      <Label htmlFor="privatize-living">
                        Privatizar personas vivas (ocultar detalles)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="exclude-recent" />
                      <Label htmlFor="exclude-recent">
                        Excluir personas nacidas en los últimos 100 años
                      </Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Acciones de exportación */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-foreground">
                      Listo para exportar
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Los árboles seleccionados se exportarán como archivos
                      GEDCOM individuales
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="bg-transparent">
                      Previsualizar exportación
                    </Button>
                    <Button className="gap-2">
                      <Download className="h-4 w-4" />
                      Exportar GEDCOM
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Barra lateral informativa */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Información de exportación</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Formato GEDCOM
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Los archivos GEDCOM son el formato estándar para compartir
                    datos genealógicos entre diferentes programas y miembros de
                    la familia.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Qué se incluye
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Registros individuales con nombres y fechas</li>
                    <li>• Relaciones y conexiones familiares</li>
                    <li>• Eventos de nacimiento, muerte y matrimonio</li>
                    <li>• Lugares y ubicaciones</li>
                    <li>• Fuentes y citas (opcional)</li>
                    <li>• Notas personales (opcional)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Detalles del archivo
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Extensión del archivo: .ged</li>
                    <li>• Formato basado en texto</li>
                    <li>
                      • Compatible con la mayoría de los programas de genealogía
                    </li>
                    <li>• Puede abrirse en editores de texto</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Privacidad y seguridad</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Protegiendo la privacidad
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Usá las opciones de privacidad para proteger información
                    sensible sobre personas vivas al compartir tu árbol
                    familiar.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Recomendaciones
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>
                      • Activá las configuraciones de privacidad para personas
                      vivas
                    </li>
                    <li>• Revisá los datos exportados antes de compartirlos</li>
                    <li>• Considerá excluir generaciones recientes</li>
                    <li>• Eliminá notas sensibles si es necesario</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historial de exportaciones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-foreground">
                        smith_family_export.ged
                      </div>
                      <div className="text-muted-foreground">Hace 2 días</div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-foreground">
                        complete_tree_backup.ged
                      </div>
                      <div className="text-muted-foreground">Hace 1 semana</div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
