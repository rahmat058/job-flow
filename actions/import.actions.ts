'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import { commitImport, type MappedImportRow } from '@/lib/services/import.service'

export async function commitImportAction(
  rows: MappedImportRow[],
): Promise<ActionResult<{ imported: number; skipped: number }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }
  const result = await commitImport(user.id, rows)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, message: result.message, data: result.data }
}
