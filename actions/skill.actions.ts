'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  addApplicationSkill,
  addUserSkill,
  removeApplicationSkill,
  removeUserSkill,
  updateUserSkill,
} from '@/lib/services/skills.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function addUserSkillAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await addUserSkill(user.id, raw))
}

export async function updateUserSkillAction(id: string, raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await updateUserSkill(user.id, id, raw))
}

export async function removeUserSkillAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await removeUserSkill(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}

export async function addApplicationSkillAction(
  applicationId: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await addApplicationSkill(user.id, applicationId, raw))
}

export async function removeApplicationSkillAction(applicationId: string, skillRowId: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await removeApplicationSkill(user.id, applicationId, skillRowId)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
