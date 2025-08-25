export interface Person {
  id: string
  firstName?: string
  middleName?: string
  lastName?: string
  maidenName?: string
  suffix?: string
  gender?: "Male" | "Female" | "Unknown"
  birthDate?: string
  birthPlace?: string
  deathDate?: string
  deathPlace?: string
  isLiving: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Relationship {
  id: string
  person1Id: string
  person2Id: string
  relationshipType: "parent" | "child" | "spouse" | "sibling"
  startDate?: string
  endDate?: string
  notes?: string
  createdAt: string
}

export interface FamilyTree {
  id: string
  name: string
  description?: string
  rootPersonId?: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

export interface TreeMembership {
  id: string
  treeId: string
  personId: string
  addedAt: string
}

export interface Source {
  id: string
  title: string
  author?: string
  publicationInfo?: string
  repository?: string
  callNumber?: string
  url?: string
  notes?: string
  createdAt: string
}

export interface Citation {
  id: string
  personId: string
  sourceId: string
  pageNumber?: string
  citationText?: string
  confidenceLevel?: number
  createdAt: string
}

export interface GedcomImport {
  id: string
  filename: string
  treeId: string
  importDate: string
  peopleImported: number
  relationshipsImported: number
  status: "pending" | "processing" | "completed" | "failed"
  errorMessage?: string
}

// UI-specific types
export interface TreeNode {
  person: Person
  children: TreeNode[]
  spouse?: Person
  x?: number
  y?: number
  generation: number
}

export interface SearchFilters {
  firstName?: string
  lastName?: string
  birthPlace?: string
  birthDateFrom?: string
  birthDateTo?: string
  deathPlace?: string
  deathDateFrom?: string
  deathDateTo?: string
  gender?: string
  isLiving?: boolean
}
