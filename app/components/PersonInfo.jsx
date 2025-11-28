"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";

export default function PersonInfoPanel({ selectedPerson, onClose }) {
  if (!selectedPerson) return null;

  return (
    <div className="w-80 h-full overflow-y-auto bg-transparent">
      <Card className="h-full rounded-none shadow-none border-none bg-transparent">
        {/* Header */}
        <Button variant="ghost" size="icon" onClick={onClose} className="w-20">
          <ArrowLeft className="w-4 h-4" />
          Volver
        </Button>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex flex-column align-center">
            <CardTitle className="text-xl font-bold">
              {selectedPerson.firstName} {selectedPerson.middleName}{" "}
              {selectedPerson.lastName}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Gender */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Género:</span>
            <Badge variant="secondary">
              {selectedPerson.gender === "Male"
                ? "Masculino"
                : selectedPerson.gender === "Female"
                ? "Femenino"
                : selectedPerson.gender === "Other"
                ? "Otro"
                : "Desconocido"}
            </Badge>
          </div>

          {/* Fecha de Nacimiento */}
          <div>
            <p className="text-sm text-muted-foreground">Fecha de nacimiento</p>
            <p className="font-medium">
              {selectedPerson.birthDate || "No especificada"}
            </p>
          </div>

          {/* Fecha de Defunción */}
          {selectedPerson.isLiving && (
            <div>
              <p className="text-sm text-muted-foreground">
                Fecha de fallecimiento
              </p>
              <p className="font-medium">{selectedPerson.deathDate || "—"}</p>
            </div>
          )}

          {/* Lugar de nacimiento */}
          <div>
            <p className="text-sm text-muted-foreground">Lugar de nacimiento</p>
            <p className="leading-tight">{selectedPerson.birthPlace || "—"}</p>
          </div>

          {/* Lugar de fallecimiento */}
          {selectedPerson.isLiving && (
            <div>
              <p className="text-sm text-muted-foreground">
                Lugar de fallecimiento
              </p>
              <p className="leading-tight">
                {selectedPerson.deathPlace || "—"}
              </p>
            </div>
          )}

          {/* Lugar de residencia */}
          <div>
            <p className="text-sm text-muted-foreground">Lugar de residencia</p>
            <p className="leading-tight">
              {selectedPerson.residencePlace || "—"}
            </p>
          </div>

          {/* Nivel académico */}
          <div>
            <p className="text-sm text-muted-foreground">Nivel académico</p>
            <p className="leading-tight">
              {selectedPerson.academicLevel || "—"}
            </p>
          </div>

          {/* Ocupación */}
          <div>
            <p className="text-sm text-muted-foreground">Ocupación</p>
            <p className="leading-tight">{selectedPerson.occupation || "—"}</p>
          </div>

          {/* Description */}
          <div>
            <p className="text-sm text-muted-foreground">Notas</p>
            <p className="leading-tight">
              {selectedPerson.notes || "Sin notas registradas."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
