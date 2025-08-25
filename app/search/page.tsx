"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchResults } from "@/components/search-results"
import { DuplicateDetection } from "@/components/duplicate-detection"
import { SavedSearches } from "@/components/saved-searches"
import { Search, Filter, Copy, BookmarkPlus, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface SearchFilters {
  firstName: string
  lastName: string
  birthPlace: string
  birthDateFrom: string
  birthDateTo: string
  deathPlace: string
  deathDateFrom: string
  deathDateTo: string
  gender: string
  isLiving: string
  treeIds: string[]
}

export default function SearchPage() {
  const [activeTab, setActiveTab] = useState<"search" | "duplicates" | "saved">("search")
  const [filters, setFilters] = useState<SearchFilters>({
    firstName: "",
    lastName: "",
    birthPlace: "",
    birthDateFrom: "",
    birthDateTo: "",
    deathPlace: "",
    deathDateFrom: "",
    deathDateTo: "",
    gender: "any",
    isLiving: "any",
    treeIds: [],
  })
  const [hasSearched, setHasSearched] = useState(false)

  const handleFilterChange = (key: keyof SearchFilters, value: string | string[]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleSearch = () => {
    setHasSearched(true)
    console.log("Searching with filters:", filters)
  }

  const clearFilters = () => {
    setFilters({
      firstName: "",
      lastName: "",
      birthPlace: "",
      birthDateFrom: "",
      birthDateTo: "",
      deathPlace: "",
      deathDateFrom: "",
      deathDateTo: "",
      gender: "any",
      isLiving: "any",
      treeIds: [],
    })
    setHasSearched(false)
  }

  const saveSearch = () => {
    console.log("Saving search:", filters)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Advanced Search</h1>
              <p className="text-muted-foreground mt-1">
                Search people across all family trees and identify duplicates
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant={activeTab === "search" ? "default" : "ghost"}
            onClick={() => setActiveTab("search")}
            className="gap-2"
          >
            <Search className="h-4 w-4" />
            Search People
          </Button>
          <Button
            variant={activeTab === "duplicates" ? "default" : "ghost"}
            onClick={() => setActiveTab("duplicates")}
            className="gap-2"
          >
            <Copy className="h-4 w-4" />
            Find Duplicates
          </Button>
          <Button
            variant={activeTab === "saved" ? "default" : "ghost"}
            onClick={() => setActiveTab("saved")}
            className="gap-2"
          >
            <BookmarkPlus className="h-4 w-4" />
            Saved Searches
          </Button>
        </div>

        {/* Search Tab */}
        {activeTab === "search" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Search Filters */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Search Filters
                  </CardTitle>
                  <CardDescription>Refine your search with specific criteria</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Name Filters */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Name</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={filters.firstName}
                          onChange={(e) => handleFilterChange("firstName", e.target.value)}
                          placeholder="Enter first name..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={filters.lastName}
                          onChange={(e) => handleFilterChange("lastName", e.target.value)}
                          placeholder="Enter last name..."
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Birth Information */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Birth Information</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="birthPlace">Birth Place</Label>
                        <Input
                          id="birthPlace"
                          value={filters.birthPlace}
                          onChange={(e) => handleFilterChange("birthPlace", e.target.value)}
                          placeholder="City, State, Country"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-2">
                          <Label htmlFor="birthDateFrom">From</Label>
                          <Input
                            id="birthDateFrom"
                            type="date"
                            value={filters.birthDateFrom}
                            onChange={(e) => handleFilterChange("birthDateFrom", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="birthDateTo">To</Label>
                          <Input
                            id="birthDateTo"
                            type="date"
                            value={filters.birthDateTo}
                            onChange={(e) => handleFilterChange("birthDateTo", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Death Information */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Death Information</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="deathPlace">Death Place</Label>
                        <Input
                          id="deathPlace"
                          value={filters.deathPlace}
                          onChange={(e) => handleFilterChange("deathPlace", e.target.value)}
                          placeholder="City, State, Country"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-2">
                          <Label htmlFor="deathDateFrom">From</Label>
                          <Input
                            id="deathDateFrom"
                            type="date"
                            value={filters.deathDateFrom}
                            onChange={(e) => handleFilterChange("deathDateFrom", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="deathDateTo">To</Label>
                          <Input
                            id="deathDateTo"
                            type="date"
                            value={filters.deathDateTo}
                            onChange={(e) => handleFilterChange("deathDateTo", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Other Filters */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Other Criteria</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select value={filters.gender} onValueChange={(value) => handleFilterChange("gender", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Any gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any gender</SelectItem>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Unknown">Unknown</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Living Status</Label>
                        <Select
                          value={filters.isLiving}
                          onValueChange={(value) => handleFilterChange("isLiving", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Any status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any status</SelectItem>
                            <SelectItem value="true">Living</SelectItem>
                            <SelectItem value="false">Deceased</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Tree Selection */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Search In Trees</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="all-trees" defaultChecked />
                        <Label htmlFor="all-trees">All Trees</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="smith-tree" />
                        <Label htmlFor="smith-tree">Smith Family Tree</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="johnson-tree" />
                        <Label htmlFor="johnson-tree">Johnson Family Tree</Label>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-4">
                    <Button onClick={handleSearch} className="w-full gap-2">
                      <Search className="h-4 w-4" />
                      Search
                    </Button>
                    <Button onClick={clearFilters} variant="outline" className="w-full bg-transparent">
                      Clear Filters
                    </Button>
                    <Button onClick={saveSearch} variant="outline" className="w-full bg-transparent gap-2">
                      <BookmarkPlus className="h-4 w-4" />
                      Save Search
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search Results */}
            <div className="lg:col-span-3">
              <SearchResults filters={filters} hasSearched={hasSearched} />
            </div>
          </div>
        )}

        {/* Duplicates Tab */}
        {activeTab === "duplicates" && <DuplicateDetection />}

        {/* Saved Searches Tab */}
        {activeTab === "saved" && <SavedSearches />}
      </div>
    </div>
  )
}
