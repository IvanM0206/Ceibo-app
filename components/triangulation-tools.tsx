"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GitBranch, Users, Target, Search } from "lucide-react"

interface TriangulationToolsProps {
  trees: string[]
}

export function TriangulationTools({ trees }: TriangulationToolsProps) {
  const [searchPerson, setSearchPerson] = useState("")
  const [selectedRelationship, setSelectedRelationship] = useState("")
  const [triangulationResults, setTriangulationResults] = useState<any>(null)

  // Mock triangulation data
  const commonAncestors = [
    {
      name: "William Smith",
      birth: "1795",
      location: "England",
      descendants: 23,
      treesFound: ["Smith Family Tree", "Johnson Lineage", "Williams Heritage"],
      confidence: 94,
    },
    {
      name: "Elizabeth Johnson",
      birth: "1800",
      location: "Ireland",
      descendants: 18,
      treesFound: ["Smith Family Tree", "Johnson Lineage"],
      confidence: 87,
    },
  ]

  const relationshipPaths = [
    {
      person1: "John Smith (Tree A)",
      person2: "Mary Johnson (Tree B)",
      relationship: "3rd cousins",
      commonAncestor: "William Smith",
      path1: "John → Robert → William → William Smith",
      path2: "Mary → Elizabeth → Thomas → William Smith",
      confidence: 89,
    },
  ]

  const handleTriangulate = () => {
    setTriangulationResults({
      commonAncestors,
      relationshipPaths,
      totalConnections: 15,
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-cyan-600" />
            Triangulation Search
          </CardTitle>
          <CardDescription>
            Find common ancestors and relationship paths between people across different family trees.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="search-person">Search Person</Label>
              <Input
                id="search-person"
                placeholder="Enter name to triangulate..."
                value={searchPerson}
                onChange={(e) => setSearchPerson(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="relationship-type">Relationship Type</Label>
              <Select value={selectedRelationship} onValueChange={setSelectedRelationship}>
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ancestor">Common Ancestor</SelectItem>
                  <SelectItem value="descendant">Common Descendant</SelectItem>
                  <SelectItem value="cousin">Cousin Relationships</SelectItem>
                  <SelectItem value="sibling">Sibling Connections</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleTriangulate} className="w-full bg-cyan-600 hover:bg-cyan-700">
                <Search className="h-4 w-4 mr-2" />
                Triangulate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {triangulationResults && (
        <Tabs defaultValue="ancestors" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ancestors">Common Ancestors</TabsTrigger>
            <TabsTrigger value="paths">Relationship Paths</TabsTrigger>
            <TabsTrigger value="network">Family Network</TabsTrigger>
          </TabsList>

          <TabsContent value="ancestors">
            <Card>
              <CardHeader>
                <CardTitle>Common Ancestors Found</CardTitle>
                <CardDescription>
                  Potential common ancestors identified across the selected family trees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {commonAncestors.map((ancestor, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{ancestor.name}</h3>
                        <Badge className="bg-emerald-50 text-emerald-600">{ancestor.confidence}% confidence</Badge>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Born:</span> {ancestor.birth}
                        </div>
                        <div>
                          <span className="font-medium">Location:</span> {ancestor.location}
                        </div>
                        <div>
                          <span className="font-medium">Descendants:</span> {ancestor.descendants}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-sm">Found in trees:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {ancestor.treesFound.map((tree) => (
                            <Badge key={tree} variant="outline" className="text-xs">
                              {tree}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <GitBranch className="h-4 w-4 mr-1" />
                          View Lineage
                        </Button>
                        <Button size="sm" variant="outline">
                          <Users className="h-4 w-4 mr-1" />
                          Show Descendants
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="paths">
            <Card>
              <CardHeader>
                <CardTitle>Relationship Paths</CardTitle>
                <CardDescription>
                  Detailed relationship paths between individuals across different trees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {relationshipPaths.map((path, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">
                            {path.person1} ↔ {path.person2}
                          </h3>
                          <p className="text-sm text-slate-600">Relationship: {path.relationship}</p>
                        </div>
                        <Badge variant="outline">{path.confidence}% match</Badge>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                        <div className="text-sm">
                          <span className="font-medium">Common Ancestor:</span> {path.commonAncestor}
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Path 1:</span>
                            <div className="text-slate-600 mt-1">{path.path1}</div>
                          </div>
                          <div>
                            <span className="font-medium">Path 2:</span>
                            <div className="text-slate-600 mt-1">{path.path2}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="network">
            <Card>
              <CardHeader>
                <CardTitle>Family Network Visualization</CardTitle>
                <CardDescription>
                  Interactive network showing connections between all compared family trees.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96 bg-slate-50 rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <GitBranch className="h-12 w-12 text-slate-400 mx-auto" />
                    <p className="text-slate-600">Network visualization would appear here</p>
                    <p className="text-sm text-slate-500">
                      Interactive graph showing {triangulationResults.totalConnections} connections
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
