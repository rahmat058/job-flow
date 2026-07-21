'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import { Select } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TABLE_PAGE_SIZE_OPTIONS, buildPageItems, type SortDirection } from '@/lib/pagination'

/** Serializable header metadata only — cell renderers must be React nodes from the server. */
export type DataTableColumnDef = {
  id: string
  header: string
  sortable?: boolean
  sortKey?: string
  className?: string
  headerClassName?: string
}

export type DataTableRow = {
  id: string
  /** Pre-rendered cell content from a Server Component (no functions). */
  cells: ReactNode[]
}

export type DataTablePaginationMeta = {
  page: number
  pageSize: number
  total: number
  pageCount: number
}

export type DataTableProps = {
  columns: DataTableColumnDef[]
  rows: DataTableRow[]
  pagination: DataTablePaginationMeta
  selectable?: boolean
  empty?: ReactNode
  filters?: ReactNode
  className?: string
}

function hrefWithParams(pathname: string, current: URLSearchParams, patch: Record<string, string | null>) {
  const next = new URLSearchParams(current.toString())
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === '') next.delete(key)
    else next.set(key, value)
  }
  const query = next.toString()
  return query ? `${pathname}?${query}` : pathname
}

function SortHeader({
  label,
  sortKey,
  activeSort,
  activeDir,
}: {
  label: string
  sortKey: string
  activeSort?: string | null
  activeDir: SortDirection
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isActive = activeSort === sortKey
  const nextDir: SortDirection = isActive && activeDir === 'asc' ? 'desc' : 'asc'

  return (
    <Link
      href={hrefWithParams(pathname, searchParams, {
        sort: sortKey,
        sortDir: nextDir,
        page: '1',
      })}
      className="inline-flex items-center gap-1 text-neutral-600 hover:text-neutral-900"
      aria-sort={isActive ? (activeDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      {label}
      {isActive ? (
        activeDir === 'asc' ? (
          <ChevronUp className="size-3.5" aria-hidden />
        ) : (
          <ChevronDown className="size-3.5" aria-hidden />
        )
      ) : (
        <ChevronUp className="size-3.5 opacity-30" aria-hidden />
      )}
    </Link>
  )
}

function DataTablePagination({ pagination }: { pagination: DataTablePaginationMeta }) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { page, pageCount, pageSize, total } = pagination
  const pages = buildPageItems(page, pageCount)
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  function go(nextPage: number) {
    router.push(
      hrefWithParams(pathname, searchParams, {
        page: String(Math.min(Math.max(1, nextPage), pageCount)),
      }),
    )
  }

  function changePageSize(value: string) {
    router.push(
      hrefWithParams(pathname, searchParams, {
        pageSize: value,
        page: '1',
      }),
    )
  }

  return (
    <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-small text-neutral-500">
        Showing{' '}
        <span className="font-semibold text-neutral-800">
          {from} to {to}
        </span>{' '}
        of <span className="font-semibold text-neutral-800">{total}</span> entries
      </p>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => go(page - 1)}
          className="text-small inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40">
          <ChevronLeft className="size-4" aria-hidden />
          Previous
        </button>
        {pages.map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`e-${index}`} className="text-small px-1 text-neutral-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => go(item)}
              className={cn(
                'text-small inline-flex size-8 items-center justify-center rounded-md font-semibold',
                item === page ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200',
              )}>
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={page >= pageCount}
          onClick={() => go(page + 1)}
          className="text-small inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40">
          Next
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <label className="text-small inline-flex items-center gap-2 text-neutral-600">
        <span className="sr-only">Rows per page</span>
        <Select
          className="h-8 w-30 py-0 shadow-none"
          value={String(pageSize)}
          onChange={(event) => changePageSize(event.target.value)}
          aria-label="Rows per page">
          {TABLE_PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size} / page
            </option>
          ))}
        </Select>
      </label>
    </div>
  )
}

/**
 * Client data table chrome. Pass serializable column defs + server-rendered `cells`
 * (React nodes). Never pass render functions from Server Components.
 */
export function DataTable({ columns, rows, pagination, selectable = true, empty, filters, className }: DataTableProps) {
  const searchParams = useSearchParams()
  const activeSort = searchParams.get('sort')
  const activeDir: SortDirection = searchParams.get('sortDir') === 'asc' ? 'asc' : 'desc'

  const ids = useMemo(() => rows.map((row) => row.id), [rows])
  const idsKey = ids.join('|')
  const [selection, setSelection] = useState<{ idsKey: string; selected: Set<string> }>({
    idsKey,
    selected: new Set(),
  })

  // Reset selection when the visible row set changes (render-time adjust, not an effect).
  if (selection.idsKey !== idsKey) {
    setSelection({ idsKey, selected: new Set() })
  }

  const selected = selection.idsKey === idsKey ? selection.selected : new Set<string>()

  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id))
  const someSelected = ids.some((id) => selected.has(id)) && !allSelected

  function toggleAll(checked: boolean) {
    setSelection({ idsKey, selected: checked ? new Set(ids) : new Set() })
  }

  function toggleOne(id: string, checked: boolean) {
    setSelection((prev) => {
      const base = prev.idsKey === idsKey ? prev.selected : new Set<string>()
      const next = new Set(base)
      if (checked) next.add(id)
      else next.delete(id)
      return { idsKey, selected: next }
    })
  }

  if (rows.length === 0 && empty) {
    return (
      <div className={cn('space-y-4', className)}>
        {filters}
        <div className="bg-surface rounded-md border border-neutral-200 p-6">{empty}</div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {filters}

      <div className="bg-surface overflow-hidden rounded-md border border-neutral-200">
        <div className="overflow-x-auto">
          <Table framed={false}>
            <TableHeader>
              <TableRow>
                {selectable ? (
                  <TableHead className="w-10 px-3">
                    <Checkbox
                      aria-label="Select all rows"
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(event) => toggleAll(event.target.checked)}
                    />
                  </TableHead>
                ) : null}
                {columns.map((column) => (
                  <TableHead key={column.id} className={column.headerClassName}>
                    {column.sortable && column.sortKey ? (
                      <SortHeader
                        label={column.header}
                        sortKey={column.sortKey}
                        activeSort={activeSort}
                        activeDir={activeDir}
                      />
                    ) : (
                      column.header
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} data-state={selected.has(row.id) ? 'selected' : undefined}>
                  {selectable ? (
                    <TableCell className="w-10 px-3">
                      <Checkbox
                        aria-label={`Select row ${row.id}`}
                        checked={selected.has(row.id)}
                        onChange={(event) => toggleOne(row.id, event.target.checked)}
                      />
                    </TableCell>
                  ) : null}
                  {columns.map((column, index) => (
                    <TableCell key={column.id} className={column.className}>
                      {row.cells[index]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <DataTablePagination pagination={pagination} />
      </div>
    </div>
  )
}
