'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import { createSavedView, deleteSavedView } from '@/lib/services/saved-views.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function createSavedViewAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await createSavedView(user.id, raw))
}

export async function deleteSavedViewAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteSavedView(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
