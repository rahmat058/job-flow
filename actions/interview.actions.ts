'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  createInterview,
  deleteInterview,
  updateInterview,
} from '@/lib/services/interviews.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function createInterviewAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await createInterview(user.id, raw))
}

export async function updateInterviewAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await updateInterview(user.id, id, raw))
}

export async function deleteInterviewAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteInterview(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
