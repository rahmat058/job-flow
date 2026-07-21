'use client'

import { useRouter } from 'next/navigation'
import { Columns3, Plus } from 'lucide-react'
import { DndContext, DragOverlay } from '@dnd-kit/core'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { updatePipelineVisibleStagesAction } from '@/actions/pipeline-visibility.actions'
import { DeleteStageModal } from '@/components/applications/delete-stage-modal'
import { PipelineCardView } from '@/components/applications/pipeline-card'
import { PipelineColumnView } from '@/components/applications/pipeline-column'
import { PipelineColumnsMenu, defaultVisibleColumnIds } from '@/components/applications/pipeline-columns-menu'
import { createStageAction, deleteStageAction, reorderStagesAction, updateStageAction } from '@/actions/stages.actions'
import { StageFormModal } from '@/components/applications/stage-form-modal'
import { Button } from '@/components/ui/button'
import { useActionToast } from '@/hooks/use-action-toast'
import { usePipelineDnd } from '@/hooks/use-pipeline-dnd'
import { cn } from '@/lib/utils/cn'
import type { PipelineColumn } from '@/types/pipeline'

export type { PipelineCard, PipelineColumn } from '@/types/pipeline'

/** Resolve saved IDs against current stages; fall back to first 5 open stages. */
export function resolveVisibleColumnIds(columns: PipelineColumn[], savedIds: string[] | null | undefined) {
  const known = new Set(columns.map((col) => col.id))
  const saved = (savedIds ?? []).filter((id) => known.has(id))
  if (saved.length > 0) return saved
  return defaultVisibleColumnIds(columns)
}

function useVisibleColumnIds(columns: PipelineColumn[], initialIds: string[]) {
  const idsKey = columns.map((col) => col.id).join('|')
  const [state, setState] = useState(() => ({
    key: idsKey,
    ids: new Set(resolveVisibleColumnIds(columns, initialIds)),
  }))

  // Stages added/removed: keep selection; only auto-show truly new stage ids.
  if (state.key !== idsKey) {
    const previousKeyIds = new Set(state.key.split('|').filter(Boolean))
    const known = new Set(columns.map((col) => col.id))
    const next = new Set<string>()

    for (const id of state.ids) {
      if (known.has(id)) next.add(id)
    }

    // Only when we already had a keyed board — not the empty→full first paint.
    if (previousKeyIds.size > 0) {
      for (const col of columns) {
        if (!previousKeyIds.has(col.id)) next.add(col.id)
      }
    }

    if (next.size === 0) {
      for (const id of resolveVisibleColumnIds(columns, initialIds)) next.add(id)
    }

    setState({ key: idsKey, ids: next })
  }

  return [state.ids, (ids: Set<string>) => setState({ key: idsKey, ids })] as const
}

function useDebouncedPersist(stageIds: string[], enabled: boolean) {
  const baseline = useRef(stageIds.join('|'))
  const timer = useRef<number | null>(null)

  useEffect(() => {
    const serialized = stageIds.join('|')
    if (!enabled || serialized === baseline.current || stageIds.length === 0) return

    if (timer.current != null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      baseline.current = serialized
      void updatePipelineVisibleStagesAction({ stageIds }).then((result) => {
        if (!result.ok) {
          // Allow retry on next change.
          baseline.current = ''
        }
      })
    }, 450)

    return () => {
      if (timer.current != null) window.clearTimeout(timer.current)
    }
  }, [stageIds, enabled])
}

export function PipelineBoard({
  columns: serverColumns,
  initialVisibleStageIds = [],
}: {
  columns: PipelineColumn[]
  /** Persisted selection from the User row; empty ⇒ default first 5 open stages. */
  initialVisibleStageIds?: string[]
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const [pending, startTransition] = useTransition()
  const { columns, isMoving, activeCard, sensors, collisionDetection, onDragStart, onDragEnd } =
    usePipelineDnd(serverColumns)

  const [visibleIds, setVisibleIds] = useVisibleColumnIds(columns, initialVisibleStageIds)
  const [createOpen, setCreateOpen] = useState(false)
  const [renameColumn, setRenameColumn] = useState<PipelineColumn | null>(null)
  const [deleteColumn, setDeleteColumn] = useState<PipelineColumn | null>(null)

  const visibleIdList = useMemo(() => Array.from(visibleIds), [visibleIds])
  useDebouncedPersist(visibleIdList, columns.length > 0)

  const visibleColumns = useMemo(() => columns.filter((col) => visibleIds.has(col.id)), [columns, visibleIds])

  function reorderRelative(columnId: string, direction: -1 | 1) {
    const index = columns.findIndex((col) => col.id === columnId)
    const swapWith = index + direction
    if (index < 0 || swapWith < 0 || swapWith >= columns.length) return

    const orderedIds = columns.map((col) => col.id)
    ;[orderedIds[index], orderedIds[swapWith]] = [orderedIds[swapWith]!, orderedIds[index]!]

    startTransition(() => {
      void runAsync(() => reorderStagesAction({ orderedIds }), {
        successMessage: 'Stage order updated.',
      })
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small text-neutral-500">
          Drag cards between stages · column visibility is saved to your account
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <PipelineColumnsMenu columns={columns} visibleIds={visibleIds} onChange={setVisibleIds} />
          <Button type="button" variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" aria-hidden />
            Add stage
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}>
        <div
          className={cn(
            'bg-surface shadow-level-1 relative rounded-md border border-neutral-200 p-3',
            isMoving && 'pointer-events-none opacity-80',
          )}>
          <div className="flex snap-x snap-mandatory scrollbar-gutter-stable gap-3 overflow-x-auto scroll-smooth pb-1">
            {visibleColumns.length === 0 ? (
              <div className="text-small flex min-h-40 w-full items-center justify-center rounded-md border border-dashed border-neutral-200 px-4 py-10 text-neutral-500">
                No stages visible. Open Columns and check at least one stage.
              </div>
            ) : (
              visibleColumns.map((column) => {
                const fullIndex = columns.findIndex((col) => col.id === column.id)
                return (
                  <PipelineColumnView
                    key={column.id}
                    column={column}
                    canMoveLeft={fullIndex > 0}
                    canMoveRight={fullIndex >= 0 && fullIndex < columns.length - 1}
                    canDelete={columns.length > 1}
                    onRename={() => setRenameColumn(column)}
                    onDelete={() => setDeleteColumn(column)}
                    onMoveLeft={() => reorderRelative(column.id, -1)}
                    onMoveRight={() => reorderRelative(column.id, 1)}
                  />
                )
              })
            )}

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="hover:border-primary-400 hover:bg-primary-100/30 hover:text-primary-700 flex w-[280px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-md border border-dashed border-neutral-300 bg-neutral-50/50 px-4 py-10 text-neutral-500 transition-colors">
              <Columns3 className="size-5" aria-hidden />
              <span className="text-small font-semibold">Add stage</span>
            </button>
          </div>
        </div>
        <DragOverlay>{activeCard ? <PipelineCardView card={activeCard} dragging /> : null}</DragOverlay>
      </DndContext>

      <StageFormModal
        key={createOpen ? 'create-open' : 'create-closed'}
        open={createOpen}
        mode="create"
        submitting={pending}
        onClose={() => setCreateOpen(false)}
        onSubmit={(values) => {
          startTransition(() => {
            void runAsync(() => createStageAction(values), {
              successMessage: 'Stage added.',
              onSuccess: () => setCreateOpen(false),
            })
          })
        }}
      />

      <StageFormModal
        key={renameColumn?.id ?? 'rename-closed'}
        open={Boolean(renameColumn)}
        mode="edit"
        initialName={renameColumn?.name}
        initialColor={renameColumn?.color ?? '#14856E'}
        initialTerminal={Boolean(renameColumn?.isTerminal)}
        submitting={pending}
        onClose={() => setRenameColumn(null)}
        onSubmit={(values) => {
          if (!renameColumn) return
          startTransition(() => {
            void runAsync(
              () =>
                updateStageAction({
                  id: renameColumn.id,
                  ...values,
                }),
              {
                successMessage: 'Stage updated.',
                onSuccess: () => setRenameColumn(null),
              },
            )
          })
        }}
      />

      <DeleteStageModal
        key={deleteColumn?.id ?? 'delete-closed'}
        open={Boolean(deleteColumn)}
        column={deleteColumn}
        otherColumns={columns.filter((col) => col.id !== deleteColumn?.id)}
        submitting={pending}
        onClose={() => setDeleteColumn(null)}
        onConfirm={(moveToStageId) => {
          if (!deleteColumn) return
          startTransition(() => {
            void runAsync(
              () =>
                deleteStageAction({
                  id: deleteColumn.id,
                  moveToStageId,
                }),
              {
                successMessage: 'Stage deleted.',
                onSuccess: () => {
                  setDeleteColumn(null)
                  router.refresh()
                },
              },
            )
          })
        }}
      />
    </div>
  )
}
