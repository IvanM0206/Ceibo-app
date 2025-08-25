"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Calendar, TreePine, Eye, Search } from "lucide-react"
import Link from "next/link"

interface SearchResultsProps {
  filters: any
  hasSearched: boolean
}

// Mock search results
const mockResults = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    firstName: "John",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1920-05-15",
    birthPlace: "New York, NY",
    deathDate: "1995-12-03",
    deathPlace: "Boston, MA",
    isLiving: false,
    treeName: "Smith Family Tree",
    treeId: "660e8400-e29b-41d4-a716-446655440001",
    matchScore: 95,
    matchReasons: ["Exact name match", "Birth place match"],
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    firstName: "Robert",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1950-03-10",
    birthPlace: "Boston, MA",
    isLiving: true,
    treeName: "Smith Family Tree",
    treeId: "660e8400-e29b-41d4-a716-446655440001",
    matchScore: 87,
    matchReasons: ["Last name match", "Birth place match"],
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440005",
    firstName: "Michael",
    lastName: "Smith",
    gender: "Male",
    birthDate: "1975-07-20",
    birthPlace: "Boston, MA",
    isLiving: true,
    treeName: "Smith Family Tree",
    treeId: "660e8400-e29b-41d4-a716-446655440001",
    matchScore: 82,
    matchReasons: ["Last name match", "Birth place match"],
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    firstName: "Mary",
    lastName: "Johnson",
    gender: "Female",
    birthDate: "1925-08-22",
    birthPlace: "Boston, MA",
    deathDate: "2010-03-18",
    deathPlace: "Boston, MA",
    isLiving: false,
    treeName: "Johnson Family Tree",
    treeId: "660e8400-e29b-41d4-a716-446655440002",
    matchScore: 78,
    matchReasons: ["Birth place match"],
  },
]

export function SearchResults({ filters, hasSearched }: SearchResultsProps) {
  const filteredResults = hasSearched ? mockResults : []

  if (!hasSearched) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="mb-2">Ready to Search</CardTitle>
          <p className="text-muted-foreground">
            Use the filters on the left to search for people across your family trees. You can search by name, dates,
            places, and other criteria.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Search Results
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Found {filteredResults.length} people matching your criteria
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select defaultValue="relevance">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Sort by Relevance</SelectItem>
                  <SelectItem value="name">Sort by Name</SelectItem>
                  <SelectItem value="birth-date">Sort by Birth Date</SelectItem>
                  <SelectItem value="tree">Sort by Tree</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Active Filters */}
      {(filters.firstName || filters.lastName || filters.birthPlace) && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-foreground">Active filters:</span>
              {filters.firstName && <Badge variant="secondary">First name: {filters.firstName}</Badge>}
              {filters.lastName && <Badge variant="secondary">Last name: {filters.lastName}</Badge>}
              {filters.birthPlace && <Badge variant="secondary">Birth place: {filters.birthPlace}</Badge>}
              {filters.gender && <Badge variant="secondary">Gender: {filters.gender}</Badge>}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results List */}
      <div className="space-y-4">
        {filteredResults.map((person) => (
          <Card key={person.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">
                        {person.firstName} {person.lastName}
                      </h3>
                      <Badge variant={person.isLiving ? "default" : "secondary"}>
                        {person.isLiving ? "Living" : "Deceased"}
                      </Badge>
                      <Badge variant="outline">{person.gender}</Badge>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span className="text-xs text-muted-foreground">{person.matchScore}% match</span>
                      </div>
                    </div>

                    <div className="space-y-2 mb-3">
                      {person.birthDate && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>Born: {new Date(person.birthDate).toLocaleDateString()}</span>
                          {person.birthPlace && <span>in {person.birthPlace}</span>}
                        </div>
                      )}
                      {person.deathDate && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>Died: {new Date(person.deathDate).toLocaleDateString()}</span>
                          {person.deathPlace && <span>in {person.deathPlace}</span>}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TreePine className="h-4 w-4" />
                        <span>From: {person.treeName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs text-muted-foreground">Match reasons:</span>
                      {person.matchReasons.map((reason, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {reason}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/people/${person.id}`}>
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Link>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/trees/${person.treeId}`}>
                      <TreePine className="h-3 w-3 mr-1" />
                      Tree
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* No Results */}
      {filteredResults.length === 0 && hasSearched && (
        <Card className="text-center py-12">
          <CardContent>
            <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">No Results Found</CardTitle>
            <p className="text-muted-foreground mb-4">
              No people match your current search criteria. Try adjusting your filters or broadening your search terms.
            </p>
            <Button variant="outline" className="bg-transparent">
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {filteredResults.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {filteredResults.length} of {filteredResults.length} results
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled className="bg-transparent">
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled className="bg-transparent">
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
