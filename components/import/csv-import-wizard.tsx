'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { commitImportAction } from '@/actions/import.actions'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { useActionToast } from '@/hooks/use-action-toast'
import {
  parseCsv,
  previewImport,
  suggestColumnMap,
  type MappedImportRow,
} from '@/lib/import/client'

const TARGET_FIELDS = [
  { key: 'jobTitle', label: 'Job title', required: true },
  { key: 'company', label: 'Company', required: true },
  { key: 'stage', label: 'Stage', required: false },
  { key: 'source', label: 'Source', required: false },
  { key: 'location', label: 'Location', required: false },
  { key: 'remoteType', label: 'Remote type', required: false },
  { key: 'employmentType', label: 'Employment type', required: false },
  { key: 'jobUrl', label: 'Job URL', required: false },
  { key: 'appliedAt', label: 'Applied date', required: false },
  { key: 'priority', label: 'Priority', required: false },
  { key: 'personalNotes', label: 'Notes', required: false },
] as const

type Step = 'upload' | 'map' | 'preview' | 'done'

export function CsvImportWizard() {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const [step, setStep] = useState<Step>('upload')
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<Record<string, string>[]>([])
  const [columnMap, setColumnMap] = useState<Record<string, string>>({})
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null)

  const preview = useMemo(
    () => (rows.length ? previewImport(rows, columnMap) : []),
    [rows, columnMap],
  )
  const validRows = preview.filter((r) => r.errors.length === 0)
  const invalidCount = preview.length - validRows.length

  function onFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '')
      const parsed = parseCsv(text)
      setHeaders(parsed.headers)
      setRows(parsed.rows.slice(0, 200))
      setColumnMap(suggestColumnMap(parsed.headers))
      setStep('map')
    }
    reader.readAsText(file)
  }

  async function onImport() {
    const payload: MappedImportRow[] = validRows.map((r) => r.data)
    await runAsync(() => commitImportAction(payload), {
      successMessage: 'Import complete.',
      onSuccess: (res) => {
        const data = res.data as { imported: number; skipped: number } | undefined
        setResult(data ?? { imported: payload.length, skipped: 0 })
        setStep('done')
        router.refresh()
      },
    })
  }

  return (
    <div className="space-y-4">
      <ol className="flex flex-wrap gap-2 text-xsmall font-semibold uppercase tracking-wide text-neutral-500">
        {(['upload', 'map', 'preview', 'done'] as Step[]).map((s, i) => (
          <li
            key={s}
            className={
              step === s
                ? 'rounded-md bg-primary-100 px-2 py-1 text-primary-700'
                : 'rounded-md bg-neutral-100 px-2 py-1'
            }>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 'upload' ? (
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Upload CSV</CardTitle>
          </CardHeader>
          <p className="text-body mb-4 text-neutral-600">
            Import up to 200 applications. Required columns after mapping: job title and company.
          </p>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-neutral-50 px-6 py-10 transition-colors hover:border-primary-300 hover:bg-primary-100/20">
            <span className="text-body font-semibold text-neutral-900">Choose a .csv file</span>
            <span className="text-small mt-1 text-neutral-500">or drag and drop</span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onFile(file)
              }}
            />
          </label>
        </Card>
      ) : null}

      {step === 'map' ? (
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Map columns</CardTitle>
          </CardHeader>
          <p className="text-small mb-4 text-neutral-500">
            {rows.length} row{rows.length === 1 ? '' : 's'} · {headers.length} columns detected
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {TARGET_FIELDS.map((field) => (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-small font-semibold text-neutral-700">
                  {field.label}
                  {field.required ? <span className="text-error"> *</span> : null}
                </span>
                <Select
                  value={columnMap[field.key] ?? ''}
                  onChange={(e) =>
                    setColumnMap((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }>
                  <option value="">— skip —</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="cancel" onClick={() => setStep('upload')}>
              Back
            </Button>
            <Button
              type="button"
              disabled={!columnMap.jobTitle || !columnMap.company}
              onClick={() => setStep('preview')}>
              Validate & preview
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 'preview' ? (
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <p className="text-small mb-3 text-neutral-600">
            {validRows.length} valid · {invalidCount} with errors (will be skipped)
          </p>
          <div className="max-h-80 overflow-auto rounded-md border border-neutral-200">
            <table className="w-full text-left text-small">
              <thead className="sticky top-0 bg-neutral-50 text-xsmall uppercase text-neutral-500">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Company</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 40).map((row) => (
                  <tr key={row.index} className="border-t border-neutral-100">
                    <td className="px-3 py-2 text-neutral-500">{row.index + 1}</td>
                    <td className="px-3 py-2 font-medium text-neutral-900">
                      {row.data.jobTitle || '—'}
                    </td>
                    <td className="px-3 py-2">{row.data.company || '—'}</td>
                    <td className="px-3 py-2">
                      {row.errors.length === 0 ? (
                        <span className="font-semibold text-[#15803D]">OK</span>
                      ) : (
                        <span className="text-error" title={row.errors.join('; ')}>
                          {row.errors[0]}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="cancel" onClick={() => setStep('map')}>
              Back
            </Button>
            <Button
              type="button"
              disabled={pending || validRows.length === 0}
              onClick={onImport}>
              {pending ? 'Importing…' : `Import ${validRows.length} rows`}
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 'done' && result ? (
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Import complete</CardTitle>
          </CardHeader>
          <p className="text-body text-neutral-700">
            Imported <strong>{result.imported}</strong> application
            {result.imported === 1 ? '' : 's'}
            {result.skipped > 0 ? ` · ${result.skipped} skipped` : ''}.
          </p>
          <div className="mt-4 flex gap-2">
            <ButtonLink href="/applications" variant="primary" size="md">
              View applications
            </ButtonLink>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setStep('upload')
                setRows([])
                setHeaders([])
                setResult(null)
              }}>
              Import another file
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
