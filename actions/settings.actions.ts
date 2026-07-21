'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import { updateApplicationSettings, updateProfileSettings, deleteAccount } from '@/lib/services/settings.service'
import { signOut } from '@/lib/auth'

export async function updateProfileSettingsAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }

  const result = await updateProfileSettings(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}

export async function updateApplicationSettingsAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }

  const result = await updateApplicationSettings(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}

export async function deleteAccountAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }

  const result = await deleteAccount(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }

  await signOut({ redirect: false })
  return { ok: true, data: result.data, message: result.message }
}

/** @deprecated Prefer updateProfileSettingsAction */
export async function updateSettingsAction(raw: unknown) {
  return updateProfileSettingsAction(raw)
}
