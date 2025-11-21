"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  TreePine,
  Users,
  Search,
  Upload,
  GitBranch,
  Database,
} from "lucide-react";
import Link from "next/link";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_DB_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_DB_ANNON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function HomePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user ?? null);
    }
    fetchUser();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TreePine className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Ceibo</h1>
                <p className="text-sm text-muted-foreground">
                  Plataforma de investigación de genealogía genética
                </p>
              </div>
            </div>
            <nav className="flex items-center gap-4">
              {!user && (
                <Button variant="ghost" asChild>
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
              )}

              {user && (
                <>
                  <Button variant="ghost" asChild>
                    <Link href="/trees">Mis Árboles</Link>
                  </Button>

                  <Button variant="ghost" asChild>
                    <Link href="/import">Importar GEDCOM</Link>
                  </Button>

                  <Button variant="ghost" asChild>
                    <Link href="/duplicates">Coincidencias</Link>
                  </Button>
                </>
              )}

              <Button variant="ghost" asChild>
                <Link href="/search">Buscar</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/busqueda">Buscador en otros sitios</Link>
              </Button>
              {user && (
                <>
                  <Button variant="ghost" asChild>
                    <Link href="/duplicates">Comparación</Link>
                  </Button>
                  <Button variant="destructive" onClick={handleLogout}>
                    Cerrar Sesión
                  </Button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Sección Principal / Hero */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-foreground mb-6">
            Descubrí tu historia familiar
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Armá, mirá y investigá tu árbol genealógico con herramientas
            potentes. Importá archivos GEDCOM, buscá registros y conectá con
            familiares desde nuestra plataforma completa.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8" asChild>
              <Link href={user ? "/trees/new" : "/login"}>
                Crear Árbol Nuevo
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 bg-transparent"
              asChild
            ></Button>
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center text-foreground mb-12">
          Herramientas Potentes de Genealogía
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <TreePine className="h-8 w-8 text-primary" />
                <CardTitle>Árboles Interactivos</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Creá árboles familiares bonitos e interactivos con arrastrar y
                soltar. Acercá, desplazá y navegá fácilmente entre generaciones.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Upload className="h-8 w-8 text-primary" />
                <CardTitle>Importar / Exportar GEDCOM</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Importá árboles existentes desde archivos GEDCOM o exportá tu
                investigación para compartirla con otros programas o familiares.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Search className="h-8 w-8 text-primary" />
                <CardTitle>Búsqueda Avanzada</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Buscá y filtrá personas por nombre, lugar, fechas y relaciones.
                Encontrá coincidencias y detectá registros duplicados.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <GitBranch className="h-8 w-8 text-primary" />
                <CardTitle>Comparar Árboles</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Compará varios árboles familiares para encontrar conexiones y
                similitudes. Triangulá relaciones y combiná linajes compatibles.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <CardTitle>Gestión de Personas</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Perfiles detallados con datos de nacimiento/fallecimiento,
                lugares, fuentes y notas. Controlá el estado vital y la
                privacidad.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-primary" />
                <CardTitle>Citas de Fuentes</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Documentá tu investigación con citas de fuentes correctas.
                Vinculá registros a personas y mantené la confianza en tu
                evidencia genealógica.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Estadísticas Rápidas */}
      <section className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">8</div>
              <div className="text-lg text-muted-foreground">
                Personas de ejemplo
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">4</div>
              <div className="text-lg text-muted-foreground">Generaciones</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">1</div>
              <div className="text-lg text-muted-foreground">
                Árbol de demostración
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pie de Página */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">
            Construido con React, Next.js y principios modernos de investigación
            genealógica.
          </p>
        </div>
      </footer>
    </div>
  );
}
