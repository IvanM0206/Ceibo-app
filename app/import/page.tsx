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
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                GEDCOM Import
              </h1>
              <p className="text-muted-foreground mt-1">
                Import existing family trees from GEDCOM files
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Import Section */}
          <div className="lg:col-span-2">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import GEDCOM File
                </CardTitle>
                <CardDescription>
                  Upload a GEDCOM (.ged) file to automatically create or update
                  your family tree. GEDCOM is the standard format used by most
                  genealogy software.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GedcomImporter />
              </CardContent>
            </Card>

            {/* Import History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Import History
                </CardTitle>
                <CardDescription>
                  View your previous GEDCOM imports and their status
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
                                {importRecord.peopleImported} people
                              </div>
                              <div className="text-muted-foreground">
                                {importRecord.relationshipsImported}{" "}
                                relationships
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

          {/* Information Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About GEDCOM</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    What is GEDCOM?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    GEDCOM (GEnealogical Data COMmunication) is a standard file
                    format for exchanging genealogical data between different
                    family tree software programs.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    Supported Data
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Individual records (names, dates, places)</li>
                    <li>• Family relationships (parents, children, spouses)</li>
                    <li>• Life events (birth, death, marriage)</li>
                    <li>• Sources and citations</li>
                    <li>• Notes and additional information</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">
                    File Requirements
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• File extension: .ged</li>
                    <li>• Maximum size: 50MB</li>
                    <li>• GEDCOM version 5.5 or later</li>
                    <li>• UTF-8 or ANSI encoding</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Export Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Export your family trees to GEDCOM format to share with other
                  genealogy software or family members.
                </p>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  asChild
                >
                  <Link href="/export">Export Trees</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Having trouble with your GEDCOM import? Check our help
                  documentation or contact support.
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    View Help Guide
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                  >
                    Contact Support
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
