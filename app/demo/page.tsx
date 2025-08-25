import { FamilyTreeVisualization } from "@/components/family-tree-visualization"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, TreePine, Users } from "lucide-react"
import Link from "next/link"

export default function DemoTreePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Demo Family Tree</h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">Demo</Badge>
                  <span className="text-sm text-muted-foreground">Smith Family • 8 people • 4 generations</span>
                </div>
              </div>
            </div>
            <Button asChild>
              <Link href="/trees/new">Create Your Own Tree</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-120px)]">
        {/* Tree Visualization */}
        <div className="flex-1 relative">
          <FamilyTreeVisualization treeId="demo" />
        </div>

        {/* Demo Information Sidebar */}
        <div className="w-80 border-l border-border bg-card p-6 overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TreePine className="h-5 w-5 text-primary" />
                Demo Tree Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-foreground mb-2">Interactive Visualization</h4>
                <p className="text-sm text-muted-foreground">
                  Click on any person to view their details. The tree shows relationships across four generations of the
                  Smith family.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-foreground mb-2">Family Relationships</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Parent-child connections</li>
                  <li>• Marriage relationships</li>
                  <li>• Multiple generations</li>
                  <li>• Living status indicators</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-foreground mb-2">Person Details</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Birth and death dates</li>
                  <li>• Birth and death places</li>
                  <li>• Gender identification</li>
                  <li>• Living status</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Sample People
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                <div className="font-medium text-foreground">John Smith (1920-1995)</div>
                <div className="text-muted-foreground">Patriarch • Born in New York, NY</div>
              </div>
              <div className="text-sm">
                <div className="font-medium text-foreground">Mary Johnson (1925-2010)</div>
                <div className="text-muted-foreground">Matriarch • Born in Boston, MA</div>
              </div>
              <div className="text-sm">
                <div className="font-medium text-foreground">Robert Smith (1950)</div>
                <div className="text-muted-foreground">Son • Living in Boston, MA</div>
              </div>
              <div className="text-sm">
                <div className="font-medium text-foreground">Michael Smith (1975)</div>
                <div className="text-muted-foreground">Grandson • Living in Boston, MA</div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6">
            <Button className="w-full" asChild>
              <Link href="/trees/new">Start Building Your Tree</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
