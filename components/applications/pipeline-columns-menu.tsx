'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronDown, ListFilter } from 'lucide-react'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils/cn'
import type { PipelineColumn } from '@/types/pipeline'

const DEFAULT_VISIBLE_COUNT = 5

export function defaultVisibleColumnIds(columns: PipelineColumn[]) {
  const open = columns.filter((col) => !col.isTerminal)
  const pool = open.length > 0 ? open : columns
  return pool.slice(0, DEFAULT_VISIBLE_COUNT).map((col) => col.id)
}

export function PipelineColumnsMenu({
  columns,
  visibleIds,
  onChange,
}: {
  columns: PipelineColumn[]
  visibleIds: Set<string>
  onChange: (next: Set<string>) => void
}) {
  const [open, setOpen] = useState(false)
  const visibleCount = useMemo(
    () => columns.filter((col) => visibleIds.has(col.id)).length,
    [columns, visibleIds],
  )

  function toggle(id: string) {
    const next = new Set(visibleIds)
    if (next.has(id)) {
      if (next.size <= 1) return
      next.delete(id)
    } else {
      next.add(id)
    }
    onChange(next)
  }

  function showDefault() {
    onChange(new Set(defaultVisibleColumnIds(columns)))
  }

  function showAll() {
    onChange(new Set(columns.map((col) => col.id)))
  }

  return (
    <DropdownMenu
      open={open}
      onOpenChange={setOpen}
      label="Toggle visible columns"
      align="right"
      menuClassName="min-w-56 max-h-80 overflow-y-auto"
      trigger={
        <span className="border-primary-700 text-primary-700 hover:bg-primary-100 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-surface px-3 text-small font-semibold">
          <ListFilter className="size-3.5" aria-hidden />
          Columns
          <span className="rounded-full bg-primary-100 px-1.5 py-0.5 text-xsmall font-semibold text-primary-700">
            {visibleCount}
          </span>
          <ChevronDown className="size-3.5 opacity-70" aria-hidden />
        </span>
      }>
      <div
        className="border-b border-neutral-100 px-3 py-2"
        onClick={(event) => event.stopPropagation()}>
        <p className="text-xsmall font-semibold tracking-wide text-neutral-500 uppercase">
          Visible stages
        </p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            className="text-xsmall font-semibold text-primary-700 hover:underline"
            onClick={showDefault}>
            Default ({Math.min(DEFAULT_VISIBLE_COUNT, columns.length)})
          </button>
          <span className="text-neutral-300">·</span>
          <button
            type="button"
            className="text-xsmall font-semibold text-primary-700 hover:underline"
            onClick={showAll}>
            Show all
          </button>
        </div>
      </div>
      <ul className="py-1" onClick={(event) => event.stopPropagation()}>
        {columns.map((column) => {
          const checked = visibleIds.has(column.id)
          return (
            <li key={column.id}>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-body text-neutral-700 transition-colors hover:bg-neutral-100"
                onClick={() => toggle(column.id)}>
                <span
                  className={cn(
                    'inline-flex size-4 shrink-0 items-center justify-center rounded border',
                    checked
                      ? 'border-primary-700 bg-primary-700 text-white'
                      : 'border-neutral-300 bg-surface',
                  )}
                  aria-hidden>
                  {checked ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: column.color || '#14856E' }}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate font-medium">{column.name}</span>
                <span className="text-xsmall text-neutral-400">{column.cards.length}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </DropdownMenu>
  )
}
