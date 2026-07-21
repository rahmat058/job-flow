'use server'

import { requireSessionUser } from '@/lib/auth'
import type { ActionResult } from '@/lib/action-result'
import {
  createApplication,
  deleteApplication,
  moveApplicationStage,
  updateApplication,
} from '@/lib/services/applications.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function createApplicationAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await createApplication(user.id, raw))
}

export async function updateApplicationAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await updateApplication(user.id, id, raw))
}

export async function deleteApplicationAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteApplication(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}

export async function moveApplicationStageAction(raw: unknown): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await moveApplicationStage(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
