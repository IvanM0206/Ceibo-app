"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Share, Download } from "lucide-react";
import Link from "next/link";
import "./index.css";
import { StrictMode, use } from "react";
import TreeGraph from "../../components/TreeGraph.jsx";

// Mock tree data
const mockTreeData = {
  id: "660e8400-e29b-41d4-a716-446655440001",
  name: "Smith Family Tree",
  description: "The Smith family genealogy spanning four generations",
  isPublic: true,
  peopleCount: 8,
  generationsCount: 4,
};

export default function TreeViewPage({ params }: { params: { id: string } }) {
  return (
    <StrictMode>
      <div className="min-h-screen flex flex-col bg-background bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/trees" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Trees
                  </Link>
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    {mockTreeData.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={mockTreeData.isPublic ? "default" : "secondary"}
                    >
                      {mockTreeData.isPublic ? "Public" : "Private"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {mockTreeData.peopleCount} people •{" "}
                      {mockTreeData.generationsCount} generations
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/trees/${params.id}/edit`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Tree
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Contenido principal */}
        <div className="flex flex-1 overflow-hidden">
          {/* Área del gráfico */}
          <div className="flex-1 relative">
            <TreeGraph />
          </div>

          {/* Sidebar */}
          <div className="w-80 border-l border-border bg-card p-6 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Tree Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Description
                  </label>
                  <p className="text-foreground">{mockTreeData.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      People
                    </label>
                    <p className="text-2xl font-bold text-primary">
                      {mockTreeData.peopleCount}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Generations
                    </label>
                    <p className="text-2xl font-bold text-primary">
                      {mockTreeData.generationsCount}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Add Person to Tree
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Import GEDCOM
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Tree Statistics
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Legend */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-primary rounded"></div>
                  <span className="text-sm">Male</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-secondary rounded"></div>
                  <span className="text-sm">Female</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-muted rounded"></div>
                  <span className="text-sm">Unknown Gender</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-0.5 bg-foreground"></div>
                  <span className="text-sm">Parent-Child</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-0.5 bg-foreground border-t-2 border-dashed"></div>
                  <span className="text-sm">Marriage</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </StrictMode>
  );
}
