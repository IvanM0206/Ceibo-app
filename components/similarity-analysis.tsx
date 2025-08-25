import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

interface SimilarityAnalysisProps {
  results: any
}

export function SimilarityAnalysis({ results }: SimilarityAnalysisProps) {
  // Mock analysis data
  const timelineData = [
    { period: "1800-1820", overlap: 15 },
    { period: "1820-1840", overlap: 28 },
    { period: "1840-1860", overlap: 42 },
    { period: "1860-1880", overlap: 35 },
    { period: "1880-1900", overlap: 22 },
    { period: "1900-1920", overlap: 18 },
  ]

  const locationData = [
    { name: "New York", value: 35, color: "#0891b2" },
    { name: "Pennsylvania", value: 28, color: "#059669" },
    { name: "Ohio", value: 22, color: "#dc2626" },
    { name: "Other", value: 15, color: "#7c3aed" },
  ]

  const relationshipTypes = [
    { type: "Parent-Child", count: 18, confidence: 92 },
    { type: "Spouse", count: 12, confidence: 88 },
    { type: "Sibling", count: 15, confidence: 85 },
    { type: "Cousin", count: 8, confidence: 72 },
  ]

  return (
    <div className="space-y-6">
      {/* Timeline Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Timeline Overlap Analysis</CardTitle>
          <CardDescription>
            Shows the temporal overlap between family trees across different time periods.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="overlap" fill="#0891b2" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Geographic Distribution */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Geographic Distribution</CardTitle>
            <CardDescription>Common locations found across the compared trees.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={locationData} cx="50%" cy="50%" outerRadius={60} dataKey="value">
                    {locationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {locationData.map((location) => (
                <div key={location.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: location.color }} />
                  <span className="text-sm">
                    {location.name} ({location.value}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Relationship Analysis</CardTitle>
            <CardDescription>Types of relationships identified between matched individuals.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {relationshipTypes.map((rel) => (
                <div key={rel.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{rel.type}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-600">{rel.count} matches</span>
                      <Badge variant="outline">{rel.confidence}%</Badge>
                    </div>
                  </div>
                  <Progress value={rel.confidence} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Surname Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Surname Frequency Analysis</CardTitle>
          <CardDescription>Most common surnames and their distribution across the compared trees.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {results.sharedSurnames.map((surname: string, index: number) => (
              <div key={surname} className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-cyan-600 mb-1">{Math.floor(Math.random() * 20) + 5}</div>
                <div className="text-sm font-medium">{surname}</div>
                <div className="text-xs text-slate-600">occurrences</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
