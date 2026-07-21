'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  createContact,
  deleteContact,
  linkApplicationContact,
  unlinkApplicationContact,
  updateContact,
} from '@/lib/services/contacts.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function createContactAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await createContact(user.id, raw))
}

export async function updateContactAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await updateContact(user.id, id, raw))
}

export async function deleteContactAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteContact(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}

export async function linkApplicationContactAction(
  applicationId: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await linkApplicationContact(user.id, applicationId, raw))
}

export async function unlinkApplicationContactAction(
  applicationId: string,
  contactId: string,
): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await unlinkApplicationContact(user.id, applicationId, contactId)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}
