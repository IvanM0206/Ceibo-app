import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Download, TreePine, Settings } from "lucide-react"
import Link from "next/link"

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
]

export default function ExportPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/import" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Import
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Export Family Trees</h1>
              <p className="text-muted-foreground mt-1">Export your family trees to GEDCOM format</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Export Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tree Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TreePine className="h-5 w-5" />
                  Select Trees to Export
                </CardTitle>
                <CardDescription>Choose which family trees you want to export to GEDCOM format</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTrees.map((tree) => (
                    <div key={tree.id} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                      <Checkbox id={tree.id} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={tree.id} className="font-medium text-foreground cursor-pointer">
                            {tree.name}
                          </Label>
                          <Badge variant={tree.isPublic ? "default" : "secondary"}>
                            {tree.isPublic ? "Public" : "Private"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{tree.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{tree.peopleCount} people</span>
                          <span>{tree.generationsCount} generations</span>
                          <span>Updated {new Date(tree.lastUpdated).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Export Options */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Export Options
                </CardTitle>
                <CardDescription>Configure your GEDCOM export settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>GEDCOM Version</Label>
                    <Select defaultValue="5.5.1">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5.5.1">GEDCOM 5.5.1 (Recommended)</SelectItem>
                        <SelectItem value="5.5">GEDCOM 5.5</SelectItem>
                        <SelectItem value="7.0">GEDCOM 7.0 (Beta)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Character Encoding</Label>
                    <Select defaultValue="utf8">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="utf8">UTF-8 (Recommended)</SelectItem>
                        <SelectItem value="ansi">ANSI</SelectItem>
                        <SelectItem value="unicode">Unicode</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-medium">Include in Export</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-living" defaultChecked />
                      <Label htmlFor="include-living">Living individuals</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-sources" defaultChecked />
                      <Label htmlFor="include-sources">Sources and citations</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-notes" defaultChecked />
                      <Label htmlFor="include-notes">Notes and additional information</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="include-media" />
                      <Label htmlFor="include-media">Media files (photos, documents)</Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-medium">Privacy Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="privatize-living" />
                      <Label htmlFor="privatize-living">Privatize living individuals (hide details)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="exclude-recent" />
                      <Label htmlFor="exclude-recent">Exclude individuals born within last 100 years</Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Actions */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-foreground">Ready to Export</h3>
                    <p className="text-sm text-muted-foreground">
                      Selected trees will be exported as individual GEDCOM files
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="bg-transparent">
                      Preview Export
                    </Button>
                    <Button className="gap-2">
                      <Download className="h-4 w-4" />
                      Export GEDCOM
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Information Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Export Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">GEDCOM Format</h4>
                  <p className="text-sm text-muted-foreground">
                    GEDCOM files are the standard format for sharing genealogical data between different software
                    programs and family members.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">What's Included</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Individual records with names and dates</li>
                    <li>• Family relationships and connections</li>
                    <li>• Birth, death, and marriage events</li>
                    <li>• Places and locations</li>
                    <li>• Sources and citations (optional)</li>
                    <li>• Personal notes (optional)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">File Details</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• File extension: .ged</li>
                    <li>• Text-based format</li>
                    <li>• Compatible with most genealogy software</li>
                    <li>• Can be opened in text editors</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Privacy & Security</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">Protecting Privacy</h4>
                  <p className="text-sm text-muted-foreground">
                    Use privacy options to protect sensitive information about living individuals when sharing your
                    family tree.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2">Recommendations</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Enable privacy settings for living people</li>
                    <li>• Review exported data before sharing</li>
                    <li>• Consider excluding recent generations</li>
                    <li>• Remove sensitive notes if needed</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Export History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-foreground">smith_family_export.ged</div>
                      <div className="text-muted-foreground">2 days ago</div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-foreground">complete_tree_backup.ged</div>
                      <div className="text-muted-foreground">1 week ago</div>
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
  )
}
