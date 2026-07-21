'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  createStage,
  deleteStage,
  reorderStages,
  updateStage,
} from '@/lib/services/stages.service'

export async function createStageAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await createStage(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}

export async function updateStageAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await updateStage(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}

export async function deleteStageAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteStage(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}

export async function reorderStagesAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await reorderStages(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}
