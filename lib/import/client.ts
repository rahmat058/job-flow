/** Client-safe CSV helpers (no server-only). */

import { z } from 'zod'

const importRowSchema = z.object({
  jobTitle: z.string().trim().min(2).max(160),
  company: z.string().trim().min(1).max(160),
  stage: z.string().trim().optional(),
  source: z.string().trim().optional(),
  location: z.string().trim().min(1).max(120).optional(),
  remoteType: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  employmentType: z
    .enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'])
    .optional(),
  jobUrl: z.string().trim().url().optional().or(z.literal('')),
  appliedAt: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  personalNotes: z.string().max(5000).optional(),
})

export type MappedImportRow = z.infer<typeof importRowSchema>

export type ImportPreviewRow = {
  index: number
  data: MappedImportRow
  errors: string[]
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
  if (lines.length === 0) return { headers: [], rows: [] }

  const headers = parseCsvLine(lines[0]!).map((h) => h.trim())
  const rows = lines.slice(1).map((line) => {
    const cells = parseCsvLine(line)
    const record: Record<string, string> = {}
    headers.forEach((header, i) => {
      record[header] = cells[i] ?? ''
    })
    return record
  })
  return { headers, rows }
}

const FIELD_ALIASES: Record<string, string[]> = {
  jobTitle: ['jobTitle', 'job_title', 'title', 'role', 'position'],
  company: ['company', 'company_name', 'companyName', 'employer'],
  stage: ['stage', 'status', 'pipeline_stage'],
  source: ['source', 'job_source', 'jobSource'],
  location: ['location', 'city'],
  remoteType: ['remoteType', 'remote_type', 'remote'],
  employmentType: ['employmentType', 'employment_type', 'employment'],
  jobUrl: ['jobUrl', 'job_url', 'url', 'link'],
  appliedAt: ['appliedAt', 'applied_at', 'applied', 'date'],
  priority: ['priority'],
  personalNotes: ['personalNotes', 'notes', 'note'],
}

export function suggestColumnMap(headers: string[]): Record<string, string> {
  const map: Record<string, string> = {}
  const lower = headers.map((h) => h.toLowerCase())
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    const idx = lower.findIndex((h) => aliases.some((a) => a.toLowerCase() === h))
    if (idx >= 0) map[field] = headers[idx]!
  }
  return map
}

export function previewImport(
  rows: Record<string, string>[],
  columnMap: Record<string, string>,
): ImportPreviewRow[] {
  return rows.map((row, index) => {
    const mapped: Record<string, string> = {}
    for (const [field, header] of Object.entries(columnMap)) {
      if (!header) continue
      mapped[field] = row[header] ?? ''
    }
    if (mapped.remoteType) mapped.remoteType = mapped.remoteType.toUpperCase().replace('-', '_')
    if (mapped.employmentType) {
      mapped.employmentType = mapped.employmentType.toUpperCase().replace(/[-\s]/g, '_')
    }
    if (mapped.priority) mapped.priority = mapped.priority.toUpperCase()
    if (mapped.jobUrl === '') delete mapped.jobUrl

    const parsed = importRowSchema.safeParse(mapped)
    if (!parsed.success) {
      return {
        index,
        data: mapped as MappedImportRow,
        errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
      }
    }
    return { index, data: parsed.data, errors: [] }
  })
}
