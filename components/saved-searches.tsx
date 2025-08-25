"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { BookmarkPlus, Trash2, Edit, Play } from "lucide-react"

interface SavedSearch {
  id: string
  name: string
  description: string
  filters: any
  createdAt: string
  lastUsed: string
  resultCount: number
}

const mockSavedSearches: SavedSearch[] = [
  {
    id: "search-1",
    name: "Smith Family in Boston",
    description: "All Smith family members born in Boston area",
    filters: {
      lastName: "Smith",
      birthPlace: "Boston",
    },
    createdAt: "2024-01-15T10:30:00Z",
    lastUsed: "2024-01-20T14:45:00Z",
    resultCount: 12,
  },
  {
    id: "search-2",
    name: "Living Relatives",
    description: "All living people across all trees",
    filters: {
      isLiving: "true",
    },
    createdAt: "2024-01-10T09:15:00Z",
    lastUsed: "2024-01-18T16:20:00Z",
    resultCount: 8,
  },
  {
    id: "search-3",
    name: "19th Century Ancestors",
    description: "People born between 1800-1900",
    filters: {
      birthDateFrom: "1800-01-01",
      birthDateTo: "1900-12-31",
    },
    createdAt: "2024-01-05T15:45:00Z",
    lastUsed: "2024-01-12T11:30:00Z",
    resultCount: 23,
  },
]

export function SavedSearches() {
  const [searches, setSearches] = useState(mockSavedSearches)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editDescription, setEditDescription] = useState("")

  const handleEdit = (search: SavedSearch) => {
    setEditingId(search.id)
    setEditName(search.name)
    setEditDescription(search.description)
  }

  const handleSaveEdit = (id: string) => {
    setSearches((prev) =>
      prev.map((search) =>
        search.id === id
          ? {
              ...search,
              name: editName,
              description: editDescription,
            }
          : search,
      ),
    )
    setEditingId(null)
    setEditName("")
    setEditDescription("")
  }

  const handleDelete = (id: string) => {
    setSearches((prev) => prev.filter((search) => search.id !== id))
  }

  const handleRunSearch = (search: SavedSearch) => {
    console.log("Running saved search:", search)
    // In real app, this would navigate to search page with filters applied
  }

  const getFilterSummary = (filters: any): string[] => {
    const summary: string[] = []
    if (filters.firstName) summary.push(`First name: ${filters.firstName}`)
    if (filters.lastName) summary.push(`Last name: ${filters.lastName}`)
    if (filters.birthPlace) summary.push(`Birth place: ${filters.birthPlace}`)
    if (filters.birthDateFrom && filters.birthDateTo) {
      summary.push(`Birth date: ${filters.birthDateFrom} to ${filters.birthDateTo}`)
    }
    if (filters.gender) summary.push(`Gender: ${filters.gender}`)
    if (filters.isLiving === "true") summary.push("Living only")
    if (filters.isLiving === "false") summary.push("Deceased only")
    return summary
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookmarkPlus className="h-5 w-5" />
            Saved Searches
          </CardTitle>
          <CardDescription>
            Manage your saved search queries and quickly re-run them to find updated results
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Saved Searches List */}
      <div className="space-y-4">
        {searches.map((search) => (
          <Card key={search.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {editingId === search.id ? (
                    <div className="space-y-3">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Search name..."
                        className="font-semibold"
                      />
                      <Input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Search description..."
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleSaveEdit(search.id)}>
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                          className="bg-transparent"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-foreground">{search.name}</h3>
                        <Badge variant="outline">{search.resultCount} results</Badge>
                      </div>
                      <p className="text-muted-foreground mb-3">{search.description}</p>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {getFilterSummary(search.filters).map((filter, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {filter}
                          </Badge>
                        ))}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        Created: {new Date(search.createdAt).toLocaleDateString()} • Last used:{" "}
                        {new Date(search.lastUsed).toLocaleDateString()}
                      </div>
                    </>
                  )}
                </div>

                {editingId !== search.id && (
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="sm" onClick={() => handleRunSearch(search)} className="gap-1">
                      <Play className="h-3 w-3" />
                      Run
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(search)}
                      className="gap-1 bg-transparent"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(search.id)}
                      className="gap-1 text-destructive hover:text-destructive bg-transparent"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {searches.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <BookmarkPlus className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">No Saved Searches</CardTitle>
            <p className="text-muted-foreground mb-4">
              Save your frequently used search queries to quickly find people and run updated searches.
            </p>
            <Button variant="outline" className="bg-transparent">
              Create Your First Search
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Search Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <h4 className="font-medium text-foreground mb-1">Save Frequently Used Searches</h4>
            <p className="text-sm text-muted-foreground">
              Save searches you run regularly to quickly access updated results as your family trees grow.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-1">Use Descriptive Names</h4>
            <p className="text-sm text-muted-foreground">
              Give your saved searches clear, descriptive names so you can easily identify them later.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-1">Regular Updates</h4>
            <p className="text-sm text-muted-foreground">
              Re-run saved searches periodically to find new matches as you add more people and data to your trees.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
