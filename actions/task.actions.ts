'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import {
  completeTask,
  createTask,
  deleteTask,
  reopenTask,
  updateTask,
} from '@/lib/services/tasks.service'
import type { ServiceResult } from '@/lib/services/result'

function toActionResult<T>(result: ServiceResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}

export async function createTaskAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await createTask(user.id, raw))
}

export async function updateTaskAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await updateTask(user.id, id, raw))
}

export async function deleteTaskAction(id: string): Promise<ActionResult> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await deleteTask(user.id, id)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message }
}

export async function completeTaskAction(id: string): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await completeTask(user.id, id))
}

export async function reopenTaskAction(id: string): Promise<ActionResult<{ id: string }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  return toActionResult(await reopenTask(user.id, id))
}
