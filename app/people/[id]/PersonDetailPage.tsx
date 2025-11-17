"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, Calendar, User, Users, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchPerson } from "@/app/services/get-person-by-id";
import { Person } from "../../types/person";

const mockRelationships = [
  { type: "spouse", person: "Mary Johnson", startDate: "1948-06-15" },
  { type: "child", person: "Robert Smith", startDate: null },
];

const mockSources = [
  { title: "1920 United States Federal Census", confidence: 4 },
  { title: "World War II Draft Registration", confidence: 5 },
];

export default function PersonDetailPage() {
    
  const params = useParams();

  const personId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [personData, setPersonData] = useState<Person | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function getPersonData() {
      if (!personId) return;
      try {
        const data = await fetchPerson(personId);
        console.log(data);
        if (isMounted && data) {
          setPersonData(data.data);
        }
      } catch (err) {
        console.error("Error fetching tree data:", err);
      }
    }
    getPersonData();

    console.log("person data", personData);

    return () => {
      isMounted = false;
    };
  }, [personId]);

  function formatDate(date: any) {
    if (!date) return "";
    const d = new Date(date);
    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    const year = d.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/search" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Volver
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {personData?.first_name} {personData?.last_name}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={personData?.is_living ? "default" : "secondary"}
                  >
                    {personData?.is_living ? "Living" : "Deceased"}
                  </Badge>
                  <Badge variant="outline">{personData?.gender}</Badge>
                </div>
              </div>
            </div>
            <Button className="gap-2" asChild>
              <Link href={`/people/${params.id}/edit`}>
                <Edit className="h-4 w-4" />
                Editar Persona
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Información Básica
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Nombre
                    </label>
                    <p className="text-foreground">
                      {personData?.first_name || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Apellido
                    </label>
                    <p className="text-foreground">
                      {personData?.last_name || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Género
                    </label>
                    <p className="text-foreground">
                      {personData?.gender || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Estado
                    </label>
                    <p className="text-foreground">
                      {personData?.is_living ? "Living" : "Deceased"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Life Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Eventos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {personData?.birth_date && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-foreground">Nacimiento</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(personData?.birth_date)}
                        {personData?.birth_place &&
                          ` en ${personData?.birth_place}`}
                      </p>
                    </div>
                  </div>
                )}
                {personData?.death_date && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-foreground">Defunción</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(personData?.death_date)}
                        {personData?.death_place &&
                          ` en ${personData?.death_place}`}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notes */}
            {personData?.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Notas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground leading-relaxed">
                    {personData?.notes}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Relationships */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Relaciones
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockRelationships.map((rel, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-foreground capitalize">
                        {rel.type}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {rel.person}
                      </p>
                      {rel.startDate && (
                        <p className="text-xs text-muted-foreground">
                          Desde {formatDate(rel.startDate)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                <Separator />
                {/*<Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-transparent"
                >
                  Agregar relación
                </Button>*/}
              </CardContent>
            </Card>

            {/* Sources */}
            {/*<Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Sources
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockSources.map((source, index) => (
                  <div key={index} className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{source.title}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${i < source.confidence ? "bg-primary" : "bg-muted"}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">Confidence: {source.confidence}/5</span>
                    </div>
                  </div>
                ))}
                <Separator />
                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  Add Source
                </Button>
              </CardContent>
            </Card>*/}

            {/* Metadata */}
            {/*<Card>
              <CardHeader>
                <CardTitle>Información del Registro</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Creado:</span>
                  <p className="text-foreground">
                    {new Date(personData?.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Actualizado:</span>
                  <p className="text-foreground">
                    {new Date(personData?.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>*/}
          </div>
        </div>
      </div>
    </div>
  );
}
