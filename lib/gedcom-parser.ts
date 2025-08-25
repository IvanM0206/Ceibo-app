// GEDCOM Parser utility functions
export interface GedcomRecord {
  level: number
  tag: string
  value?: string
  xref?: string
  children: GedcomRecord[]
}

export interface ParsedGedcom {
  header: GedcomRecord | null
  individuals: GedcomRecord[]
  families: GedcomRecord[]
  sources: GedcomRecord[]
  errors: string[]
}

export class GedcomParser {
  private lines: string[] = []
  private currentIndex = 0
  private errors: string[] = []

  parse(gedcomContent: string): ParsedGedcom {
    this.lines = gedcomContent
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
    this.currentIndex = 0
    this.errors = []

    const result: ParsedGedcom = {
      header: null,
      individuals: [],
      families: [],
      sources: [],
      errors: [],
    }

    try {
      while (this.currentIndex < this.lines.length) {
        const record = this.parseRecord()
        if (record) {
          switch (record.tag) {
            case "HEAD":
              result.header = record
              break
            case "INDI":
              result.individuals.push(record)
              break
            case "FAM":
              result.families.push(record)
              break
            case "SOUR":
              result.sources.push(record)
              break
          }
        }
      }
    } catch (error) {
      this.errors.push(`Parsing error: ${error instanceof Error ? error.message : "Unknown error"}`)
    }

    result.errors = this.errors
    return result
  }

  private parseRecord(): GedcomRecord | null {
    if (this.currentIndex >= this.lines.length) return null

    const line = this.lines[this.currentIndex]
    const parsed = this.parseLine(line)

    if (!parsed) {
      this.currentIndex++
      return null
    }

    const record: GedcomRecord = {
      level: parsed.level,
      tag: parsed.tag,
      value: parsed.value,
      xref: parsed.xref,
      children: [],
    }

    this.currentIndex++

    // Parse children (records with higher level numbers)
    while (this.currentIndex < this.lines.length) {
      const nextLine = this.lines[this.currentIndex]
      const nextParsed = this.parseLine(nextLine)

      if (!nextParsed || nextParsed.level <= parsed.level) {
        break
      }

      const childRecord = this.parseRecord()
      if (childRecord) {
        record.children.push(childRecord)
      }
    }

    return record
  }

  private parseLine(line: string): { level: number; tag: string; value?: string; xref?: string } | null {
    const match = line.match(/^(\d+)\s+(@\w+@\s+)?(\w+)(\s+(.*))?$/)

    if (!match) {
      this.errors.push(`Invalid GEDCOM line format: ${line}`)
      return null
    }

    return {
      level: Number.parseInt(match[1]),
      xref: match[2]?.trim(),
      tag: match[3],
      value: match[5]?.trim(),
    }
  }

  // Convert parsed GEDCOM to our database format
  static convertToPersonRecord(individualRecord: GedcomRecord): any {
    const person: any = {
      firstName: "",
      lastName: "",
      gender: "Unknown",
      isLiving: true,
    }

    individualRecord.children.forEach((child) => {
      switch (child.tag) {
        case "NAME":
          const nameParts = child.value?.split("/") || []
          person.firstName = nameParts[0]?.trim() || ""
          person.lastName = nameParts[1]?.trim() || ""
          break
        case "SEX":
          person.gender = child.value === "M" ? "Male" : child.value === "F" ? "Female" : "Unknown"
          break
        case "BIRT":
          const birthDate = child.children.find((c) => c.tag === "DATE")
          const birthPlace = child.children.find((c) => c.tag === "PLAC")
          if (birthDate) person.birthDate = this.parseGedcomDate(birthDate.value)
          if (birthPlace) person.birthPlace = birthPlace.value
          break
        case "DEAT":
          person.isLiving = false
          const deathDate = child.children.find((c) => c.tag === "DATE")
          const deathPlace = child.children.find((c) => c.tag === "PLAC")
          if (deathDate) person.deathDate = this.parseGedcomDate(deathDate.value)
          if (deathPlace) person.deathPlace = deathPlace.value
          break
        case "NOTE":
          person.notes = child.value
          break
      }
    })

    return person
  }

  private static parseGedcomDate(dateStr?: string): string | undefined {
    if (!dateStr) return undefined

    // Simple date parsing - in real implementation, handle various GEDCOM date formats
    const match = dateStr.match(/(\d{1,2})\s+(\w{3})\s+(\d{4})/)
    if (match) {
      const months: { [key: string]: string } = {
        JAN: "01",
        FEB: "02",
        MAR: "03",
        APR: "04",
        MAY: "05",
        JUN: "06",
        JUL: "07",
        AUG: "08",
        SEP: "09",
        OCT: "10",
        NOV: "11",
        DEC: "12",
      }
      const day = match[1].padStart(2, "0")
      const month = months[match[2]] || "01"
      const year = match[3]
      return `${year}-${month}-${day}`
    }

    return dateStr
  }
}

// GEDCOM Export utility
export class GedcomExporter {
  static exportTree(treeData: any): string {
    const lines: string[] = []

    // Header
    lines.push("0 HEAD")
    lines.push("1 SOUR FamilyTree Pro")
    lines.push("2 VERS 1.0")
    lines.push("1 GEDC")
    lines.push("2 VERS 5.5.1")
    lines.push("2 FORM LINEAGE-LINKED")
    lines.push("1 CHAR UTF-8")
    lines.push(`1 DATE ${new Date().toISOString().split("T")[0]}`)

    // Individuals
    treeData.people?.forEach((person: any, index: number) => {
      const id = `I${index + 1}`
      lines.push(`0 @${id}@ INDI`)
      lines.push(`1 NAME ${person.firstName || ""} /${person.lastName || ""}/`)

      if (person.gender) {
        const sex = person.gender === "Male" ? "M" : person.gender === "Female" ? "F" : "U"
        lines.push(`1 SEX ${sex}`)
      }

      if (person.birthDate || person.birthPlace) {
        lines.push("1 BIRT")
        if (person.birthDate) lines.push(`2 DATE ${this.formatGedcomDate(person.birthDate)}`)
        if (person.birthPlace) lines.push(`2 PLAC ${person.birthPlace}`)
      }

      if (!person.isLiving && (person.deathDate || person.deathPlace)) {
        lines.push("1 DEAT")
        if (person.deathDate) lines.push(`2 DATE ${this.formatGedcomDate(person.deathDate)}`)
        if (person.deathPlace) lines.push(`2 PLAC ${person.deathPlace}`)
      }

      if (person.notes) {
        lines.push(`1 NOTE ${person.notes}`)
      }
    })

    // Trailer
    lines.push("0 TRLR")

    return lines.join("\n")
  }

  private static formatGedcomDate(dateStr: string): string {
    const date = new Date(dateStr)
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
  }
}
