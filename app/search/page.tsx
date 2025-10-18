"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { SearchResults } from "@/components/search-results"
import { DuplicateDetection } from "@/components/duplicate-detection"
import { SavedSearches } from "@/components/saved-searches"
import { Search, Filter, BookmarkPlus, ArrowLeft, ChevronDown } from "lucide-react"
import Link from "next/link"
import { searchPeople } from "../services/get-people"

interface SearchFilters {
  firstName?: string
  lastName?: string
  birthPlace?: string
  birthDateFrom?: string
  birthDateTo?: string
  deathPlace?: string
  deathDateFrom?: string
  deathDateTo?: string
  gender?: string
  isLiving?: string
}

export default function SearchPage() {
  const [activeTab, setActiveTab] = useState<"search" | "duplicates" | "saved">("search")
  const [filters, setFilters] = useState<SearchFilters>({
    firstName: "",
    lastName: "",
    birthPlace: "",
    birthDateFrom: undefined,
    birthDateTo: undefined,
    deathPlace: "",
    deathDateFrom: undefined,
    deathDateTo: undefined,
    gender: "any",
    isLiving: "any"
  })
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const handleFilterChange = (key: keyof SearchFilters, value: string | string[]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleSearch = async () => {
    setHasSearched(true);
    console.log("Searching with filters:", filters);
    try {
      setIsLoading(true);
      const data = await searchPeople(filters);
      setSearchResults(data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
    }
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
      isLiving: "any"
    })
    setHasSearched(false)
    setShowAdvanced(false)
  }

  const saveSearch = () => {
    console.log("Saving search:", filters)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center gap-4">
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
            Find Duplicates
          </Button>
          <Button
            variant={activeTab === "saved" ? "default" : "ghost"}
            onClick={() => setActiveTab("saved")}
            className="gap-2"
          >
            Saved Searches
          </Button>
        </div>

        {/* Search Tab */}
        {activeTab === "search" && (
          <div>
            {/* Search Bar */}
            <Card className="mb-6">
              <CardContent className="flex flex-col md:flex-row gap-2 items-center">
                <Input
                  placeholder="Search by first or last name..."
                  value={filters.firstName} // podrías combinar firstName y lastName o hacer otro estado para el input principal
                  onChange={(e) => handleFilterChange("firstName", e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSearch} className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Search
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2"
                >
                  Filters
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  />
                </Button>
              </CardContent>

              {/* Advanced Filters */}
              {showAdvanced && (
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {/* Name */}
                  <div>
                    <Label>First Name</Label>
                    <Input
                      value={filters.firstName}
                      onChange={(e) => handleFilterChange("firstName", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input
                      value={filters.lastName}
                      onChange={(e) => handleFilterChange("lastName", e.target.value)}
                    />
                  </div>
                  {/* Birth Info */}
                  <div>
                    <Label>Birth Place</Label>
                    <Input
                      value={filters.birthPlace}
                      onChange={(e) => handleFilterChange("birthPlace", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Birth Date From</Label>
                    <Input
                      type="date"
                      value={filters.birthDateFrom}
                      onChange={(e) => handleFilterChange("birthDateFrom", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Birth Date To</Label>
                    <Input
                      type="date"
                      value={filters.birthDateTo}
                      onChange={(e) => handleFilterChange("birthDateTo", e.target.value)}
                    />
                  </div>
                  {/* Death Info */}
                  <div>
                    <Label>Death Place</Label>
                    <Input
                      value={filters.deathPlace}
                      onChange={(e) => handleFilterChange("deathPlace", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Death Date From</Label>
                    <Input
                      type="date"
                      value={filters.deathDateFrom}
                      onChange={(e) => handleFilterChange("deathDateFrom", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Death Date To</Label>
                    <Input
                      type="date"
                      value={filters.deathDateTo}
                      onChange={(e) => handleFilterChange("deathDateTo", e.target.value)}
                    />
                  </div>
                  {/* Other Filters */}
                  <div>
                    <Label>Gender</Label>
                    <Select
                      value={filters.gender}
                      onValueChange={(v) => handleFilterChange("gender", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Living Status</Label>
                    <Select
                      value={filters.isLiving}
                      onValueChange={(v) => handleFilterChange("isLiving", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="true">Living</SelectItem>
                        <SelectItem value="false">Deceased</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Trees */}
                  <div className="md:col-span-3">
                    <Label>Search In Trees</Label>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <Checkbox id="all-trees" defaultChecked />
                      <Label htmlFor="all-trees">All Trees</Label>
                      <Checkbox id="smith-tree" />
                      <Label htmlFor="smith-tree">Smith Family Tree</Label>
                      <Checkbox id="johnson-tree" />
                      <Label htmlFor="johnson-tree">Johnson Family Tree</Label>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Results */}
            {hasSearched && !isLoading && (
              <div className="mt-6">
                <SearchResults filters={filters} hasSearched={hasSearched} results={searchResults} />
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/30"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
              </div>
            )}

            {!hasSearched && (
              <Card className="text-center py-12">
                <CardContent>
                  <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <CardTitle className="mb-2">Ready to Search</CardTitle>
                  <p className="text-muted-foreground">
                    Use the filters on the top to search for people across our database. You can search by name, dates,
                    places, and other criteria.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "duplicates" && <DuplicateDetection />}
        {activeTab === "saved" && <SavedSearches />}
      </div>
    </div>
  )
}
