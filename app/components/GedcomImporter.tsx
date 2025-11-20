"use client";

import type React from "react";

import { useState, useCallback, useRef, useEffect } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
  FileInput,
} from "lucide-react";
import { leerGedcom } from "@/app/utils/gedcom";
import { createTree } from "@/app/services/create-tree";
import { getTreeData, fetchTrees } from "@/app/services/get-trees";
import { createPeople } from "@/app/services/add-people";
import { addTreeMemberships } from "@/app/services/add-people-to-tree";
import { addRelationship } from "@/app/services/add-relationships";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";



interface ImportProgress {
  stage: string;
  progress: number;
  peopleProcessed: number;
  relationshipsProcessed: number;
  errors: string[];
}
function parseGedcomDate(raw?: string): {
  isoDate: string | null; // fecha exacta si existe
  qualifier: "EXACT" | "BEF" | "AFT" | "ABT" | "BET" | null;
  rangeStart?: string; // ISO
  rangeEnd?: string; // ISO
} {
  if (!raw) return { isoDate: null, qualifier: null };
  const s = raw.trim().toUpperCase();

  // EXACT: dd MMM yyyy | MMM yyyy | yyyy
  const months: Record<string, string> = {
    JAN: "01",
    FEB: "02",
    MAR: "03",
    APR: "04",
    MAY: "05",
    JUN: "06",
    JUL: "07",
    AUG: "08",
    SEP: "09",
    OCT: "10",
    NOV: "11",
    DEC: "12",
  };
  const dayMonthYear = s.match(/^(\d{1,2})\s+([A-Z]{3})\s+(\d{3,4})$/);
  if (dayMonthYear) {
    const [, d, m, y] = dayMonthYear;
    return {
      isoDate: `${y}-${months[m]}-${String(d).padStart(2, "0")}`,
      qualifier: "EXACT",
    };
  }
  const monthYear = s.match(/^([A-Z]{3})\s+(\d{3,4})$/);
  if (monthYear) {
    const [, m, y] = monthYear;
    return { isoDate: `${y}-${months[m]}-01`, qualifier: "EXACT" };
  }
  const yearOnly = s.match(/^(\d{3,4})$/);
  if (yearOnly) {
    const [, y] = yearOnly;
    return { isoDate: `${y}-01-01`, qualifier: "EXACT" };
  }

  // BEF / AFT / ABT
  const bef = s.match(/^BEF\s+(\d{3,4})$/);
  if (bef) {
    const y = bef[1];
    return {
      isoDate: null,
      qualifier: "BEF",
      rangeEnd: `${Number(y) - 1}-12-31`,
    };
  }
  const aft = s.match(/^AFT\s+(\d{3,4})$/);
  if (aft) {
    const y = aft[1];
    return {
      isoDate: null,
      qualifier: "AFT",
      rangeStart: `${Number(y) + 1}-01-01`,
    };
  }
  const abt = s.match(/^ABT\s+(\d{3,4})$/);
  if (abt) {
    const y = abt[1];
    // aproximamos al medio del año; si no querés, dejá isoDate = null
    return { isoDate: `${y}-07-01`, qualifier: "ABT" };
  }

  // BET d MMM yyyy AND d MMM yyyy  (o solo años)
  const bet = s.match(/^BET\s+(.+)\s+AND\s+(.+)$/);
  if (bet) {
    const start = parseGedcomDate(bet[1]);
    const end = parseGedcomDate(bet[2]);
    return {
      isoDate: null,
      qualifier: "BET",
      rangeStart: start.isoDate ?? start.rangeStart,
      rangeEnd: end.isoDate ?? end.rangeEnd,
    };
  }

  return { isoDate: null, qualifier: null };
}

export function GedcomImporter() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetTree, setTargetTree] = useState<string>("");
  const [newTreeName, setNewTreeName] = useState<string>("");
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<ImportProgress | null>(
    null
  );
  const [importComplete, setImportComplete] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [trees, setTrees] = useState<any[]>([]);
  const [loadingTrees, setLoadingTrees] = useState(true);
  const [gedcomErrors, setGedcomErrors] = useState<string[]>([]);
  const [showErrorsDialog, setShowErrorsDialog] = useState(false);


  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.toLowerCase().endsWith(".ged")) {
        setSelectedFile(file);
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.files);
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleImport = () => {
    if (!selectedFile) return;

    console.log("Leyendo archivo GEDCOM...");
    setIsImporting(true);
    setImportProgress({
      stage: "Parsing GEDCOM file...",
      progress: 10,
      peopleProcessed: 0,
      relationshipsProcessed: 0,
      errors: [],
    });

    leerGedcom(selectedFile, async (personasRaw: any, relacionesRaw: any, inconsistencias: string[]) => {
      try {

        setGedcomErrors(inconsistencias);

        if (inconsistencias.length > 0) {
          setShowErrorsDialog(true);
          setIsImporting(false);
          
          // 🛑 No avanzar con la importación
          return;
        }


        console.log("✅ GEDCOM cargado correctamente");

        console.log(personasRaw, relacionesRaw);

        // Árbol nuevo
        let treeId = targetTree;
        if (targetTree === "new") {
          setImportProgress({
            stage: "Creating new family tree...",
            progress: 40,
            peopleProcessed: 0,
            relationshipsProcessed: 0,
            errors: [],
          });

          const newTree = await createTree(newTreeName);
          console.log("ARBOL CREADO:", newTree);
          treeId = newTree.id;
        } else {
          // Árbol existente
          treeId = targetTree;
          console.log("📂 Importando en árbol existente:", treeId);

          try {
            const treeData = await getTreeData(treeId);
            console.log("Datos del árbol existente:", treeData);
          } catch (err) {
            console.warn(
              "⚠️ No se pudo verificar el árbol, continuando igual.",
              err
            );
          }

          setImportProgress({
            stage: "Importing into existing tree...",
            progress: 40,
            peopleProcessed: 0,
            relationshipsProcessed: 0,
            errors: [],
          });
        }

        setImportProgress({
          stage: "Tree loaded successfully!",
          progress: 60,
          peopleProcessed: personasRaw.length,
          relationshipsProcessed: relacionesRaw.length,
          errors: [],
        });



        const personas = personasRaw.map((p: any) => {
            const { isoDate, qualifier, rangeStart, rangeEnd } = parseGedcomDate(
              p.fechaNacimiento
            );

            const sexoRaw = (p.sexo || p.genero || p.sex || "").toUpperCase();

            return {
              id: p.id,
              first_name: p.nombre || "",
              last_name: p.apellido || "",
              birth_date:
                isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : null,
              gender:
                sexoRaw === "M"
                  ? "Male"
                  : sexoRaw === "F"
                  ? "Female"
                  : "Unknown",
              notes: qualifier ? `[NACIMIENTO: ${p.fechaNacimiento}]` : "",
            };
          });

        const createdPeople = await createPeople(personas);

        setImportProgress({
          stage: "People created successfully!",
          progress: 80,
          peopleProcessed: personas.length,
          relationshipsProcessed: relacionesRaw.length,
          errors: [],
        });

        const idMap = new Map<string, string>();
        for (let i = 0; i < personasRaw.length; i++) {
          idMap.set(String(personasRaw[i].id), String(createdPeople[i].id));
        }

        const getRelPair = (r: any) => {
          const parent = r.persona1Id;
          const child = r.persona2Id;
          if (!parent || !child) {
            throw new Error(
              "Relacion mal formada: faltan persona1Id/persona2Id"
            );
          }
          return [String(parent), String(child)] as const;
        };

        await addTreeMemberships(
          createdPeople.map((cp: any) => ({ personId: cp.id })),
          treeId
        );

        const relaciones = relacionesRaw.map((r: any) => {
          const [parentClientId, childClientId] = getRelPair(r);
          const parentDbId = idMap.get(parentClientId);
          const childDbId = idMap.get(childClientId);
          if (!parentDbId || !childDbId) {
            console.error("Relacion no mapeada:", r, {
              parentClientId,
              childClientId,
            });
            throw new Error("IDs vacíos");
          }
          return {
            personOneId: parentDbId,
            personTwoId: childDbId,
            relationshipType: "parent",
          };
        });

        const relacionesUnicas: any = Array.from(
          new Map(
            relaciones.map((r: any) => [`${r.personOneId}-${r.personTwoId}`, r])
          ).values()
        );

        await addRelationship(relacionesUnicas);

        setImportProgress({
          stage: "Import completed successfully!",
          progress: 100,
          peopleProcessed: personas.length,
          relationshipsProcessed: relaciones.length,
          errors: [],
        });

        setIsImporting(false);
        setImportComplete(true);
        router.push(`/trees/${treeId}`);
      } catch (error: any) {
        console.error("❌ Error al crear árbol:", error);
        setImportProgress({
          stage: "Error creating tree",
          progress: 100,
          peopleProcessed: 0,
          relationshipsProcessed: 0,
          errors: [error.message],
        });
      }
    });
  };

  const resetImporter = () => {
    setSelectedFile(null);
    setTargetTree("");
    setNewTreeName("");
    setIsImporting(false);
    setImportProgress(null);
    setImportComplete(false);
  };

  useEffect(() => {
    const loadTrees = async () => {
      try {
        const data = await fetchTrees();
        setTrees(data);
      } catch (error) {
        console.error("Error al obtener árboles:", error);
      } finally {
        setLoadingTrees(false);
      }
    };

    loadTrees();
  }, []);

  return (
    <div className="space-y-6">
      {/* Subida de archivo */}
      {!selectedFile && (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
            }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Subir archivo GEDCOM
          </h3>
          <p className="text-muted-foreground mb-4">
            Arrastrá y soltá tu archivo .ged aquí, o hacé clic para buscarlo
          </p>
          <Input
            type="file"
            accept=".ged"
            onChange={handleFileSelect}
            className="hidden"
            id="gedcom-file"
          />
          <Button variant="outline" className="cursor-pointer bg-transparent">
            <Label htmlFor="gedcom-file">Elegir archivo</Label>
          </Button>
        </div>
      )}

      {/* Archivo seleccionado */}
      {selectedFile && !isImporting && !importComplete && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-medium text-foreground">
                    {selectedFile.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFile(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Opciones de importación */}
      {selectedFile && !isImporting && !importComplete && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Destino de importación</Label>
            <Select value={targetTree} onValueChange={setTargetTree}>
              <SelectTrigger>
                <SelectValue placeholder="Elegí dónde importar..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">Crear nuevo árbol</SelectItem>

                {loadingTrees && (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Cargando árboles...
                  </div>
                )}

                {!loadingTrees &&
                  trees.map((tree) => (
                    <SelectItem key={tree.id} value={tree.id}>
                      {tree.name || "Árbol sin nombre"}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {targetTree === "new" && (
            <div className="space-y-2">
              <Label htmlFor="newTreeName">Nombre del nuevo árbol</Label>
              <Input
                id="newTreeName"
                value={newTreeName}
                onChange={(e) => setNewTreeName(e.target.value)}
                placeholder="Ingresá un nombre para el nuevo árbol familiar..."
              />
            </div>
          )}

          <Button
            onClick={handleImport}
            disabled={
              !targetTree || (targetTree === "new" && !newTreeName.trim())
            }
            className="w-full"
          >
            Iniciar importación
          </Button>
        </div>
      )}

      {/* Progreso de importación */}
      {isImporting && importProgress && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-foreground">
                  Importando archivo GEDCOM
                </h3>
                <div className="text-sm text-muted-foreground">
                  {importProgress.progress}%
                </div>
              </div>

              <Progress value={importProgress.progress} className="w-full" />

              <div className="text-sm text-muted-foreground">
                {importProgress.stage}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium text-foreground">
                    Personas procesadas
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {importProgress.peopleProcessed}
                  </div>
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    Relaciones procesadas
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {importProgress.relationshipsProcessed}
                  </div>
                </div>
              </div>

              {importProgress.errors.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Se encontraron {importProgress.errors.length} advertencia(s)
                    durante la importación.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Importación completa */}
      {importComplete && importProgress && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h3 className="text-xl font-bold text-foreground">
                ¡Importación completada con éxito!
              </h3>
              <p className="text-muted-foreground">
                Tu archivo GEDCOM fue importado con{" "}
                {importProgress.peopleProcessed} personas y{" "}
                {importProgress.relationshipsProcessed} relaciones.
              </p>

              <div className="flex gap-4 justify-center">
                <Button asChild>
                  <a href="/trees/660e8400-e29b-41d4-a716-446655440001">
                    Ver árbol familiar
                  </a>
                </Button>
                <Button
                  variant="outline"
                  onClick={resetImporter}
                  className="bg-transparent"
                >
                  Importar otro archivo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showErrorsDialog} onOpenChange={setShowErrorsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Inconsistencias detectadas en el GEDCOM. No se genero el arbol.</DialogTitle>
          </DialogHeader>

          {gedcomErrors.length === 0 ? (
            <p className="text-sm text-gray-600">
              No se encontraron inconsistencias.
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-1 max-h-64 overflow-auto text-sm">
              {gedcomErrors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          )}

          <DialogFooter>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-md"
              onClick={() => setShowErrorsDialog(false)}
            >
              Cerrar
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


    </div>
  );
}
