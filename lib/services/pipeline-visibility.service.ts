import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { pipelineVisibleStagesSchema } from '@/schemas/pipeline-visibility.schema'

export async function getPipelineVisibleStageIds(userId: string): Promise<string[]> {
  const user = await prisma.user.findFirst({
    where: { id: userId, ...NOT_DELETED },
    select: { pipelineVisibleStageIds: true },
  })
  return user?.pipelineVisibleStageIds ?? []
}

export async function updatePipelineVisibleStages(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ stageIds: string[] }>> {
  const parsed = pipelineVisibleStagesSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const user = await prisma.user.findFirst({ where: { id: userId, ...NOT_DELETED } })
  if (!user) return fail('Account not found.', 404)

  const owned = await prisma.applicationStage.findMany({
    where: { userId, id: { in: parsed.data.stageIds } },
    select: { id: true },
  })
  const ownedIds = new Set(owned.map((s) => s.id))
  const stageIds = parsed.data.stageIds.filter((id) => ownedIds.has(id))

  if (stageIds.length === 0) {
    return fail('Keep at least one visible stage.', 422)
  }

  await prisma.user.update({
    where: { id: userId },
    data: { pipelineVisibleStageIds: stageIds },
  })

  revalidatePath('/pipeline')
  return ok({ stageIds }, 'Column visibility saved.')
}
