"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, AlertCircle, CheckCircle, X, FileInput } from "lucide-react"
import { fetchPeople } from "@/app/services/get-people"

interface ImportProgress {
  stage: string
  progress: number
  peopleProcessed: number
  relationshipsProcessed: number
  errors: string[]
}

export function GedcomImporter() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [targetTree, setTargetTree] = useState<string>("")
  const [newTreeName, setNewTreeName] = useState<string>("")
  const [isImporting, setIsImporting] = useState(false)
  const [importProgress, setImportProgress] = useState<ImportProgress | null>(null)
  const [importComplete, setImportComplete] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.name.toLowerCase().endsWith(".ged")) {
        setSelectedFile(file)
      }
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const simulateImport = async () => {
    setIsImporting(true)
    setImportComplete(false)

    const stages = [
      { stage: "Validating GEDCOM file...", progress: 10, people: 0, relationships: 0 },
      { stage: "Parsing individuals...", progress: 30, people: 15, relationships: 0 },
      { stage: "Processing relationships...", progress: 60, people: 45, relationships: 20 },
      { stage: "Creating family connections...", progress: 80, people: 45, relationships: 38 },
      { stage: "Finalizing import...", progress: 95, people: 45, relationships: 38 },
      { stage: "Import completed successfully!", progress: 100, people: 45, relationships: 38 },
    ]

    for (const stage of stages) {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setImportProgress({
        stage: stage.stage,
        progress: stage.progress,
        peopleProcessed: stage.people,
        relationshipsProcessed: stage.relationships,
        errors: [],
      })
    }

    setIsImporting(false)
    setImportComplete(true)
  }

  const handleImport = () => {
    if (!selectedFile) return
    fetchPeople().then((data) => console.log(data)).catch((err) => console.log(err));
  }

  const resetImporter = () => {
    setSelectedFile(null)
    setTargetTree("")
    setNewTreeName("")
    setIsImporting(false)
    setImportProgress(null)
    setImportComplete(false)
  }

  return (
    <div className="space-y-6">
      {/* File Upload */}
      {!selectedFile && (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Upload GEDCOM File</h3>
          <p className="text-muted-foreground mb-4">Drag and drop your .ged file here, or click to browse</p>
          <Input type="file" accept=".ged" onChange={handleFileSelect} className="hidden" id="gedcom-file" />
            <Button variant="outline" className="cursor-pointer bg-transparent">
              <Label htmlFor="gedcom-file">
                Choose File
              </Label>
            </Button>
     </div>
      )}

      {/* Selected File */}
      {selectedFile && !isImporting && !importComplete && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <div className="font-medium text-foreground">{selectedFile.name}</div>
                  <div className="text-sm text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedFile(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Import Options */}
      {selectedFile && !isImporting && !importComplete && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Import Destination</Label>
            <Select value={targetTree} onValueChange={setTargetTree}>
              <SelectTrigger>
                <SelectValue placeholder="Choose where to import..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">Create New Tree</SelectItem>
                <SelectItem value="660e8400-e29b-41d4-a716-446655440001">Smith Family Tree</SelectItem>
                <SelectItem value="660e8400-e29b-41d4-a716-446655440002">Johnson Family Tree</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {targetTree === "new" && (
            <div className="space-y-2">
              <Label htmlFor="newTreeName">New Tree Name</Label>
              <Input
                id="newTreeName"
                value={newTreeName}
                onChange={(e) => setNewTreeName(e.target.value)}
                placeholder="Enter name for new family tree..."
              />
            </div>
          )}

          <Button
            onClick={handleImport}
            disabled={!targetTree || (targetTree === "new" && !newTreeName.trim())}
            className="w-full"
          >
            Start Import
          </Button>
        </div>
      )}

      {/* Import Progress */}
      {isImporting && importProgress && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-foreground">Importing GEDCOM File</h3>
                <div className="text-sm text-muted-foreground">{importProgress.progress}%</div>
              </div>

              <Progress value={importProgress.progress} className="w-full" />

              <div className="text-sm text-muted-foreground">{importProgress.stage}</div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium text-foreground">People Processed</div>
                  <div className="text-2xl font-bold text-primary">{importProgress.peopleProcessed}</div>
                </div>
                <div>
                  <div className="font-medium text-foreground">Relationships Processed</div>
                  <div className="text-2xl font-bold text-primary">{importProgress.relationshipsProcessed}</div>
                </div>
              </div>

              {importProgress.errors.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {importProgress.errors.length} warning(s) encountered during import.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Import Complete */}
      {importComplete && importProgress && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h3 className="text-xl font-bold text-foreground">Import Completed Successfully!</h3>
              <p className="text-muted-foreground">
                Your GEDCOM file has been imported with {importProgress.peopleProcessed} people and{" "}
                {importProgress.relationshipsProcessed} relationships.
              </p>

              <div className="flex gap-4 justify-center">
                <Button asChild>
                  <a href="/trees/660e8400-e29b-41d4-a716-446655440001">View Family Tree</a>
                </Button>
                <Button variant="outline" onClick={resetImporter} className="bg-transparent">
                  Import Another File
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
