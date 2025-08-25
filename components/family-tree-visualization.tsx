"use client"

import { useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, Calendar, MapPin } from "lucide-react"

interface Person {
  id: string
  firstName: string
  lastName: string
  gender: "Male" | "Female" | "Unknown"
  birthDate?: string
  birthPlace?: string
  deathDate?: string
  isLiving: boolean
}

interface TreeNode {
  person: Person
  x: number
  y: number
  generation: number
  children: TreeNode[]
  spouse?: Person
}

// Mock family tree data with positioning
const mockTreeData: TreeNode[] = [
  {
    person: {
      id: "1",
      firstName: "John",
      lastName: "Smith",
      gender: "Male",
      birthDate: "1920-05-15",
      birthPlace: "New York, NY",
      deathDate: "1995-12-03",
      isLiving: false,
    },
    x: 400,
    y: 50,
    generation: 1,
    children: [
      {
        person: {
          id: "3",
          firstName: "Robert",
          lastName: "Smith",
          gender: "Male",
          birthDate: "1950-03-10",
          birthPlace: "Boston, MA",
          isLiving: true,
        },
        x: 400,
        y: 200,
        generation: 2,
        children: [
          {
            person: {
              id: "5",
              firstName: "Michael",
              lastName: "Smith",
              gender: "Male",
              birthDate: "1975-07-20",
              birthPlace: "Boston, MA",
              isLiving: true,
            },
            x: 300,
            y: 350,
            generation: 3,
            children: [
              {
                person: {
                  id: "7",
                  firstName: "Emily",
                  lastName: "Smith",
                  gender: "Female",
                  birthDate: "2005-09-12",
                  birthPlace: "Boston, MA",
                  isLiving: true,
                },
                x: 250,
                y: 500,
                generation: 4,
                children: [],
              },
              {
                person: {
                  id: "8",
                  firstName: "James",
                  lastName: "Smith",
                  gender: "Male",
                  birthDate: "2008-04-30",
                  birthPlace: "Boston, MA",
                  isLiving: true,
                },
                x: 350,
                y: 500,
                generation: 4,
                children: [],
              },
            ],
            spouse: {
              id: "6",
              firstName: "Jennifer",
              lastName: "Wilson",
              gender: "Female",
              birthDate: "1978-02-14",
              birthPlace: "Seattle, WA",
              isLiving: true,
            },
          },
        ],
        spouse: {
          id: "4",
          firstName: "Susan",
          lastName: "Davis",
          gender: "Female",
          birthDate: "1952-11-05",
          birthPlace: "Chicago, IL",
          isLiving: true,
        },
      },
    ],
    spouse: {
      id: "2",
      firstName: "Mary",
      lastName: "Johnson",
      gender: "Female",
      birthDate: "1925-08-22",
      birthPlace: "Boston, MA",
      deathDate: "2010-03-18",
      isLiving: false,
    },
  },
]

interface FamilyTreeVisualizationProps {
  treeId: string
}

export function FamilyTreeVisualization({ treeId }: FamilyTreeVisualizationProps) {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const svgRef = useRef<SVGSVGElement>(null)

  const getPersonColor = (gender: string) => {
    switch (gender) {
      case "Male":
        return "hsl(var(--primary))"
      case "Female":
        return "hsl(var(--secondary))"
      default:
        return "hsl(var(--muted))"
    }
  }

  const renderConnections = (nodes: TreeNode[]): JSX.Element[] => {
    const connections: JSX.Element[] = []

    const processNode = (node: TreeNode) => {
      // Draw connections to children
      node.children.forEach((child) => {
        connections.push(
          <line
            key={`${node.person.id}-${child.person.id}`}
            x1={node.x}
            y1={node.y + 40}
            x2={child.x}
            y2={child.y - 10}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
          />,
        )
        processNode(child)
      })

      // Draw marriage connection
      if (node.spouse) {
        const spouseX = node.x + 120
        connections.push(
          <line
            key={`marriage-${node.person.id}`}
            x1={node.x + 80}
            y1={node.y + 20}
            x2={spouseX}
            y2={node.y + 20}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
            strokeDasharray="5,5"
          />,
        )
      }
    }

    nodes.forEach(processNode)
    return connections
  }

  const renderPersonNodes = (nodes: TreeNode[]): JSX.Element[] => {
    const elements: JSX.Element[] = []

    const processNode = (node: TreeNode) => {
      // Main person node
      elements.push(
        <g key={node.person.id}>
          <rect
            x={node.x - 40}
            y={node.y - 20}
            width="80"
            height="40"
            rx="8"
            fill={getPersonColor(node.person.gender)}
            stroke="hsl(var(--border))"
            strokeWidth="2"
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => setSelectedPerson(node.person)}
          />
          <text
            x={node.x}
            y={node.y - 5}
            textAnchor="middle"
            className="text-xs font-medium fill-white pointer-events-none"
          >
            {node.person.firstName}
          </text>
          <text x={node.x} y={node.y + 8} textAnchor="middle" className="text-xs fill-white pointer-events-none">
            {node.person.lastName}
          </text>
        </g>,
      )

      // Spouse node
      if (node.spouse) {
        const spouseX = node.x + 120
        elements.push(
          <g key={node.spouse.id}>
            <rect
              x={spouseX - 40}
              y={node.y - 20}
              width="80"
              height="40"
              rx="8"
              fill={getPersonColor(node.spouse.gender)}
              stroke="hsl(var(--border))"
              strokeWidth="2"
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setSelectedPerson(node.spouse!)}
            />
            <text
              x={spouseX}
              y={node.y - 5}
              textAnchor="middle"
              className="text-xs font-medium fill-white pointer-events-none"
            >
              {node.spouse.firstName}
            </text>
            <text x={spouseX} y={node.y + 8} textAnchor="middle" className="text-xs fill-white pointer-events-none">
              {node.spouse.lastName}
            </text>
          </g>,
        )
      }

      // Process children
      node.children.forEach(processNode)
    }

    nodes.forEach(processNode)
    return elements
  }

  return (
    <div className="relative w-full h-full bg-muted/20">
      {/* SVG Tree Visualization */}
      <svg
        ref={svgRef}
        className="w-full h-full"
        viewBox={`${-pan.x} ${-pan.y} ${800 / zoom} ${600 / zoom}`}
        style={{ cursor: selectedPerson ? "default" : "grab" }}
      >
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" opacity="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Render connections */}
        {renderConnections(mockTreeData)}

        {/* Render person nodes */}
        {renderPersonNodes(mockTreeData)}
      </svg>

      {/* Person Details Panel */}
      {selectedPerson && (
        <div className="absolute top-4 left-4 w-80">
          <Card className="shadow-lg">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {selectedPerson.firstName} {selectedPerson.lastName}
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedPerson.isLiving ? "default" : "secondary"} className="text-xs">
                        {selectedPerson.isLiving ? "Living" : "Deceased"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {selectedPerson.gender}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPerson(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </Button>
              </div>

              <div className="space-y-2 text-sm">
                {selectedPerson.birthDate && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Born: {new Date(selectedPerson.birthDate).toLocaleDateString()}</span>
                  </div>
                )}
                {selectedPerson.birthPlace && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedPerson.birthPlace}</span>
                  </div>
                )}
                {selectedPerson.deathDate && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Died: {new Date(selectedPerson.deathDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" className="text-xs bg-transparent">
                  View Details
                </Button>
                <Button size="sm" variant="outline" className="text-xs bg-transparent">
                  Edit Person
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-4 left-4">
        <Card className="bg-card/90 backdrop-blur-sm">
          <div className="p-3">
            <p className="text-xs text-muted-foreground">
              Click on any person to view details • Use zoom controls to navigate
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
