'use server'

import type { ActionResult } from '@/lib/action-result'
import { requireSessionUser } from '@/lib/auth'
import { updatePipelineVisibleStages } from '@/lib/services/pipeline-visibility.service'

export async function updatePipelineVisibleStagesAction(
  raw: unknown,
): Promise<ActionResult<{ stageIds: string[] }>> {
  const user = await requireSessionUser()
  if (!user) return { ok: false, error: 'You must be signed in.' }

  const result = await updatePipelineVisibleStages(user.id, raw)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, data: result.data, message: result.message }
}
