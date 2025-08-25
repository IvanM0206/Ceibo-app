import { PersonForm } from "@/components/person-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewPersonPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/people" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to People
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Add New Person</h1>
              <p className="text-muted-foreground mt-1">Create a new person record for your family tree</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Person Information</CardTitle>
              <CardDescription>
                Fill in the details below to create a new person record. Required fields are marked with an asterisk.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PersonForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
