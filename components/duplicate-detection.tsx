"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Copy, User, Calendar, MapPin, AlertTriangle, CheckCircle, Play, Merge } from "lucide-react"

interface DuplicatePair {
  id: string
  person1: any
  person2: any
  similarityScore: number
  matchingFields: string[]
  conflictingFields: string[]
  confidence: "High" | "Medium" | "Low"
}

const mockDuplicates: DuplicatePair[] = [
  {
    id: "dup-1",
    person1: {
      id: "1",
      firstName: "John",
      lastName: "Smith",
      birthDate: "1920-05-15",
      birthPlace: "New York, NY",
      treeName: "Smith Family Tree",
    },
    person2: {
      id: "2",
      firstName: "John",
      lastName: "Smith",
      birthDate: "1920-05-15",
      birthPlace: "New York",
      treeName: "Johnson Family Tree",
    },
    similarityScore: 95,
    matchingFields: ["First Name", "Last Name", "Birth Date"],
    conflictingFields: ["Birth Place (formatting)"],
    confidence: "High",
  },
  {
    id: "dup-2",
    person1: {
      id: "3",
      firstName: "Mary",
      lastName: "Johnson",
      birthDate: "1925-08-22",
      birthPlace: "Boston, MA",
      treeName: "Smith Family Tree",
    },
    person2: {
      id: "4",
      firstName: "Mary",
      lastName: "Johnston",
      birthDate: "1925-08-20",
      birthPlace: "Boston, Massachusetts",
      treeName: "Wilson Family Tree",
    },
    similarityScore: 78,
    matchingFields: ["First Name", "Birth Place (similar)"],
    conflictingFields: ["Last Name (similar)", "Birth Date (2 days difference)"],
    confidence: "Medium",
  },
]

export function DuplicateDetection() {
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [selectedTrees, setSelectedTrees] = useState<string>("all")
  const [confidenceLevel, setConfidenceLevel] = useState<string>("medium")

  const startScan = async () => {
    setIsScanning(true)
    setScanProgress(0)

    // Simulate scanning progress
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsScanning(false)
          return 100
        }
        return prev + 10
      })
    }, 300)
  }

  const getConfidenceBadgeVariant = (confidence: string) => {
    switch (confidence) {
      case "High":
        return "destructive"
      case "Medium":
        return "default"
      case "Low":
        return "secondary"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      {/* Scan Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Duplicate Detection
          </CardTitle>
          <CardDescription>
            Automatically identify potential duplicate people across your family trees using advanced matching
            algorithms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Scan Trees</label>
              <Select value={selectedTrees} onValueChange={setSelectedTrees}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Trees</SelectItem>
                  <SelectItem value="smith">Smith Family Tree</SelectItem>
                  <SelectItem value="johnson">Johnson Family Tree</SelectItem>
                  <SelectItem value="cross-tree">Cross-Tree Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Minimum Confidence</label>
              <Select value={confidenceLevel} onValueChange={setConfidenceLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High Confidence Only</SelectItem>
                  <SelectItem value="medium">Medium & High</SelectItem>
                  <SelectItem value="low">All Matches</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {!isScanning && scanProgress === 0 && (
            <Button onClick={startScan} className="gap-2">
              <Play className="h-4 w-4" />
              Start Duplicate Scan
            </Button>
          )}

          {isScanning && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Scanning for duplicates...</span>
                <span className="text-sm text-muted-foreground">{scanProgress}%</span>
              </div>
              <Progress value={scanProgress} className="w-full" />
              <p className="text-xs text-muted-foreground">
                Comparing names, dates, and locations across {selectedTrees === "all" ? "all trees" : "selected trees"}
              </p>
            </div>
          )}

          {scanProgress === 100 && !isScanning && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Scan completed! Found {mockDuplicates.length} potential duplicate pairs.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Duplicate Results */}
      {scanProgress === 100 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Potential Duplicates Found</CardTitle>
              <CardDescription>
                Review these potential duplicate pairs and decide whether to merge or dismiss them
              </CardDescription>
            </CardHeader>
          </Card>

          {mockDuplicates.map((duplicate) => (
            <Card key={duplicate.id} className="border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <Copy className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Potential Duplicate Pair</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={getConfidenceBadgeVariant(duplicate.confidence)}>
                          {duplicate.confidence} Confidence
                        </Badge>
                        <span className="text-sm text-muted-foreground">{duplicate.similarityScore}% similarity</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="bg-transparent">
                      Dismiss
                    </Button>
                    <Button size="sm" className="gap-1">
                      <Merge className="h-3 w-3" />
                      Merge
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Person 1 */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">Person 1</span>
                      <Badge variant="outline" className="text-xs">
                        {duplicate.person1.treeName}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Name:</span> {duplicate.person1.firstName}{" "}
                        {duplicate.person1.lastName}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        <span>Born: {new Date(duplicate.person1.birthDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        <span>{duplicate.person1.birthPlace}</span>
                      </div>
                    </div>
                  </div>

                  {/* Person 2 */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">Person 2</span>
                      <Badge variant="outline" className="text-xs">
                        {duplicate.person2.treeName}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Name:</span> {duplicate.person2.firstName}{" "}
                        {duplicate.person2.lastName}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        <span>Born: {new Date(duplicate.person2.birthDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        <span>{duplicate.person2.birthPlace}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Analysis */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Matching Fields
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {duplicate.matchingFields.map((field, index) => (
                          <Badge key={index} variant="outline" className="text-xs bg-green-50 border-green-200">
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3 text-yellow-500" />
                        Conflicting Fields
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {duplicate.conflictingFields.map((field, index) => (
                          <Badge key={index} variant="outline" className="text-xs bg-yellow-50 border-yellow-200">
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Duplicates Found */}
      {scanProgress === 100 && mockDuplicates.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <CardTitle className="mb-2">No Duplicates Found</CardTitle>
            <p className="text-muted-foreground">
              Great! No potential duplicate people were found in your selected trees with the current confidence level.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
