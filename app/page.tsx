import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TreePine, Users, Search, Upload, GitBranch, Database } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TreePine className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">FamilyTree Pro</h1>
                <p className="text-sm text-muted-foreground">Genetic Genealogy Research Platform</p>
              </div>
            </div>
            <nav className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <Link href="/login">Log In</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/trees">My Trees</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/search">Search</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/import">Import GEDCOM</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-foreground mb-6">Discover Your Family History</h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Build, visualize, and research your family tree with powerful genealogy tools. Import GEDCOM files, search
            records, and connect with relatives through our comprehensive platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8" asChild>
              <Link href="/trees/new">Create New Tree</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent" asChild>
              <Link href="/demo">View Demo Tree</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center text-foreground mb-12">Powerful Genealogy Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <TreePine className="h-8 w-8 text-primary" />
                <CardTitle>Interactive Family Trees</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Create beautiful, interactive family trees with drag-and-drop functionality. Zoom, pan, and navigate
                through generations with ease.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Upload className="h-8 w-8 text-primary" />
                <CardTitle>GEDCOM Import/Export</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Import existing family trees from GEDCOM files or export your research to share with other genealogy
                platforms and family members.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Search className="h-8 w-8 text-primary" />
                <CardTitle>Advanced Search</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Search and filter people by name, location, dates, and relationships. Find potential matches and
                identify duplicate records across trees.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <GitBranch className="h-8 w-8 text-primary" />
                <CardTitle>Tree Comparison</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Compare multiple family trees to find connections and similarities. Triangulate relationships and merge
                compatible lineages.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <CardTitle>Person Management</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Detailed person profiles with birth/death information, locations, sources, and notes. Track living
                status and privacy settings.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-primary" />
                <CardTitle>Source Citations</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed">
                Document your research with proper source citations. Link records to people and maintain confidence
                levels for your genealogical evidence.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">8</div>
              <div className="text-lg text-muted-foreground">Sample People</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">4</div>
              <div className="text-lg text-muted-foreground">Generations</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">1</div>
              <div className="text-lg text-muted-foreground">Demo Tree</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">Built with React, Next.js, and modern genealogy research principles.</p>
        </div>
      </footer>
    </div>
  )
}
