import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, Calendar, MapPin, Link, AlertCircle } from "lucide-react"

interface TreeComparisonProps {
  trees: string[]
  matches: number
}

export function TreeComparison({ trees, matches }: TreeComparisonProps) {
  // Mock match data
  const matchData = [
    {
      id: 1,
      person1: { name: "John Smith", birth: "1845", location: "New York", tree: "Smith Family Tree" },
      person2: { name: "John Smith", birth: "1845", location: "New York", tree: "Johnson Lineage" },
      confidence: 95,
      matchType: "Exact Match",
      evidence: ["Same name", "Same birth year", "Same location", "Similar family structure"],
    },
    {
      id: 2,
      person1: { name: "Mary Johnson", birth: "1850", location: "Pennsylvania", tree: "Smith Family Tree" },
      person2: { name: "Mary Johnston", birth: "1851", location: "Pennsylvania", tree: "Williams Heritage" },
      confidence: 78,
      matchType: "Likely Match",
      evidence: ["Similar name", "Close birth years", "Same location", "Spouse matches"],
    },
    {
      id: 3,
      person1: { name: "Robert Williams", birth: "1820", location: "Ohio", tree: "Williams Heritage" },
      person2: { name: "Robert Williams", birth: "1820", location: "Ohio", tree: "Brown Ancestry" },
      confidence: 88,
      matchType: "Strong Match",
      evidence: ["Same name", "Same birth year", "Same location", "Children match"],
    },
  ]

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return "text-emerald-600 bg-emerald-50"
    if (confidence >= 75) return "text-amber-600 bg-amber-50"
    return "text-red-600 bg-red-50"
  }

  const getMatchIcon = (matchType: string) => {
    switch (matchType) {
      case "Exact Match":
        return <Users className="h-4 w-4 text-emerald-600" />
      case "Strong Match":
        return <Link className="h-4 w-4 text-cyan-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-amber-600" />
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Person Matches</CardTitle>
          <CardDescription>
            Potential matches found between the selected family trees based on names, dates, and locations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {matchData.map((match) => (
              <div key={match.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getMatchIcon(match.matchType)}
                    <span className="font-semibold">{match.matchType}</span>
                  </div>
                  <Badge className={getConfidenceColor(match.confidence)}>{match.confidence}% confidence</Badge>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">{match.person1.name}</h4>
                    <div className="space-y-1 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Born {match.person1.birth}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{match.person1.location}</span>
                      </div>
                      <div className="text-xs text-slate-500">From: {match.person1.tree}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">{match.person2.name}</h4>
                    <div className="space-y-1 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Born {match.person2.birth}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{match.person2.location}</span>
                      </div>
                      <div className="text-xs text-slate-500">From: {match.person2.tree}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-sm text-slate-900 mb-2">Evidence</h5>
                  <div className="flex flex-wrap gap-1">
                    {match.evidence.map((evidence, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {evidence}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Merge Records
                  </Button>
                  <Button size="sm" variant="outline">
                    Mark as Different
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
