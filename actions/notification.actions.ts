'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/services/notifications.service'

export async function markNotificationReadAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await markNotificationRead(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await markAllNotificationsRead(user.id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
