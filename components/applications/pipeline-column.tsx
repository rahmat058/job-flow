'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { useDroppable } from '@dnd-kit/core'
import type { PipelineColumn } from '@/types/pipeline'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { SortablePipelineCard } from '@/components/applications/pipeline-card'
import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { DropdownItem, DropdownMenu, DropdownSeparator } from '@/components/ui/dropdown-menu'

export function PipelineColumnView({
  column,
  canMoveLeft,
  canMoveRight,
  canDelete,
  onRename,
  onDelete,
  onMoveLeft,
  onMoveRight,
}: {
  column: PipelineColumn
  canMoveLeft: boolean
  canMoveRight: boolean
  canDelete: boolean
  onRename: () => void
  onDelete: () => void
  onMoveLeft: () => void
  onMoveRight: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const ids = column.cards.map((card) => card.id)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <section
      ref={setNodeRef}
      className={cn(
        'shadow-level-1 flex w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-md border border-neutral-200 bg-neutral-50/80',
        isOver && 'border-primary-300 ring-primary-700/20 ring-2',
      )}>
      <header className="bg-surface/95 sticky top-0 z-10 flex items-center gap-2 border-b border-neutral-200 px-3 py-2.5 backdrop-blur-sm">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: column.color || '#14856E' }}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-body truncate font-semibold text-neutral-900">{column.name}</h2>
          {column.isTerminal ? <p className="text-xsmall text-neutral-400">Closed stage</p> : null}
        </div>
        <span className="text-xsmall rounded-full bg-neutral-100 px-2 py-0.5 font-semibold text-neutral-600">
          {column.cards.length}
        </span>
        <DropdownMenu
          open={menuOpen}
          onOpenChange={setMenuOpen}
          label={`Actions for ${column.name}`}
          trigger={
            <span className="inline-flex size-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800">
              <MoreHorizontal className="size-4" />
            </span>
          }>
          <DropdownItem
            onClick={() => {
              setMenuOpen(false)
              onRename()
            }}>
            <Pencil className="size-4 text-neutral-500" aria-hidden />
            Rename
          </DropdownItem>
          <DropdownItem
            disabled={!canMoveLeft}
            onClick={() => {
              setMenuOpen(false)
              onMoveLeft()
            }}>
            <ArrowLeft className="size-4 text-neutral-500" aria-hidden />
            Move left
          </DropdownItem>
          <DropdownItem
            disabled={!canMoveRight}
            onClick={() => {
              setMenuOpen(false)
              onMoveRight()
            }}>
            <ArrowRight className="size-4 text-neutral-500" aria-hidden />
            Move right
          </DropdownItem>
          {canDelete ? (
            <>
              <DropdownSeparator />
              <DropdownItem
                className="text-error hover:text-error hover:bg-[#FEE2E2]"
                onClick={() => {
                  setMenuOpen(false)
                  onDelete()
                }}>
                <Trash2 className="size-4" aria-hidden />
                Delete column
              </DropdownItem>
            </>
          ) : null}
        </DropdownMenu>
      </header>

      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="flex max-h-[min(70vh,36rem)] min-h-36 flex-1 flex-col gap-2 overflow-y-auto p-2">
          {column.cards.length === 0 ? (
            <div
              className={cn(
                'bg-surface/60 flex flex-1 items-center justify-center rounded-md border border-dashed border-neutral-200 px-3 py-8',
                isOver && 'border-primary-400 bg-primary-100/40',
              )}>
              <p className="text-small text-center text-neutral-400">Drop applications here</p>
            </div>
          ) : (
            column.cards.map((card) => <SortablePipelineCard key={card.id} card={card} />)
          )}
        </div>
      </SortableContext>
    </section>
  )
}
