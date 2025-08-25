import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, TreePine } from "lucide-react"
import Link from "next/link"

export default function NewTreePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/trees" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Trees
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Create New Family Tree</h1>
              <p className="text-muted-foreground mt-1">Start building your family genealogy</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <TreePine className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>Tree Information</CardTitle>
                  <CardDescription>Provide basic information about your family tree to get started.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="treeName">Tree Name *</Label>
                  <Input id="treeName" placeholder="e.g., Smith Family Tree" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your family tree, its origins, or any special notes..."
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="isPublic" />
                  <Label htmlFor="isPublic">Make this tree public</Label>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">Getting Started Options</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary/20">
                      <CardContent className="p-4 text-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <TreePine className="h-6 w-6 text-primary" />
                        </div>
                        <h4 className="font-medium text-foreground mb-2">Start from Scratch</h4>
                        <p className="text-sm text-muted-foreground">
                          Begin with an empty tree and add people manually
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-primary/20">
                      <CardContent className="p-4 text-center">
                        <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <TreePine className="h-6 w-6 text-secondary" />
                        </div>
                        <h4 className="font-medium text-foreground mb-2">Import GEDCOM</h4>
                        <p className="text-sm text-muted-foreground">
                          Upload an existing GEDCOM file to populate your tree
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" className="gap-2">
                    <TreePine className="h-4 w-4" />
                    Create Tree
                  </Button>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
