'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { moveApplicationStageAction } from '@/actions/application.actions'
import { useThrottledCallback } from '@/hooks/use-throttled-callback'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  beginMoveCard,
  commitMoveCard,
  hydratePipeline,
  rollbackMoveCard,
  selectPipelineActiveCard,
  selectPipelineColumns,
  selectPipelineIsMoving,
  setActiveCardId,
} from '@/store/slices/pipeline-slice'
import { pushToast } from '@/store/slices/ui-slice'
import { pipelineSignature, type PipelineColumn } from '@/types/pipeline'

export function usePipelineDnd(serverColumns: PipelineColumn[]) {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const columns = useAppSelector(selectPipelineColumns)
  const isMoving = useAppSelector(selectPipelineIsMoving)
  const activeCard = useAppSelector(selectPipelineActiveCard)

  const signature = useMemo(() => pipelineSignature(serverColumns), [serverColumns])

  useEffect(() => {
    dispatch(hydratePipeline(serverColumns))
    // Hydrate only when server column/card ids change (avoid clobbering optimistic moves).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, signature])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const refreshBoard = useThrottledCallback(() => {
    router.refresh()
  }, 400)

  function onDragStart(event: DragStartEvent) {
    dispatch(setActiveCardId(String(event.active.id)))
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event
    dispatch(setActiveCardId(null))
    if (!over || isMoving) return

    const applicationId = String(active.id)
    const overId = String(over.id)

    const fromColumn = columns.find((col) => col.cards.some((c) => c.id === applicationId))
    if (!fromColumn) return

    const toColumn =
      columns.find((col) => col.id === overId) ??
      columns.find((col) => col.cards.some((c) => c.id === overId))

    if (!toColumn || fromColumn.id === toColumn.id) return

    dispatch(beginMoveCard({ applicationId, toStageId: toColumn.id }))

    void (async () => {
      const result = await moveApplicationStageAction({
        applicationId,
        toStageId: toColumn.id,
      })

      if (!result.ok) {
        dispatch(rollbackMoveCard())
        dispatch(
          pushToast({
            message: result.error ?? 'Could not move card.',
            variant: 'error',
          }),
        )
        return
      }

      dispatch(commitMoveCard())
      dispatch(
        pushToast({
          message: result.message ?? 'Stage updated.',
          variant: 'success',
        }),
      )
      refreshBoard()
    })()
  }

  return {
    columns,
    isMoving,
    activeCard,
    sensors,
    collisionDetection: closestCorners,
    onDragStart,
    onDragEnd,
  }
}
