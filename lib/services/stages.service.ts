import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { slugify } from '@/lib/utils/slug'
import {
  createStageSchema,
  deleteStageSchema,
  reorderStagesSchema,
  updateStageSchema,
} from '@/schemas/stage.schema'

async function uniqueSlug(userId: string, baseName: string, excludeId?: string) {
  const base = slugify(baseName) || 'stage'
  let candidate = base
  let n = 2
  for (;;) {
    const existing = await prisma.applicationStage.findFirst({
      where: {
        userId,
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
    if (!existing) return candidate
    candidate = `${base}-${n}`
    n += 1
  }
}

export async function createStage(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = createStageSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const maxOrder = await prisma.applicationStage.aggregate({
    where: { userId },
    _max: { sortOrder: true },
  })

  const slug = await uniqueSlug(userId, parsed.data.name)
  const stage = await prisma.applicationStage.create({
    data: {
      userId,
      name: parsed.data.name.trim(),
      slug,
      color: parsed.data.color ?? '#14856E',
      isTerminal: parsed.data.isTerminal ?? false,
      isDefault: false,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  })

  // Keep a newly added column visible when the user already has a saved Columns set.
  const user = await prisma.user.findFirst({
    where: { id: userId },
    select: { pipelineVisibleStageIds: true },
  })
  if (user && user.pipelineVisibleStageIds.length > 0) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        pipelineVisibleStageIds: [...user.pipelineVisibleStageIds, stage.id],
      },
    })
  }

  revalidatePath('/pipeline')
  revalidatePath('/applications')
  revalidatePath('/applications/new')
  return ok({ id: stage.id }, 'Stage added.')
}

export async function updateStage(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = updateStageSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const stage = await prisma.applicationStage.findFirst({
    where: { id: parsed.data.id, userId },
  })
  if (!stage) return fail('Stage not found.', 404)

  const data: { name?: string; slug?: string; color?: string; isTerminal?: boolean } = {}
  if (parsed.data.name) {
    data.name = parsed.data.name.trim()
    data.slug = await uniqueSlug(userId, parsed.data.name, stage.id)
  }
  if (parsed.data.color) data.color = parsed.data.color
  if (parsed.data.isTerminal !== undefined) data.isTerminal = parsed.data.isTerminal

  await prisma.applicationStage.update({ where: { id: stage.id }, data })

  revalidatePath('/pipeline')
  revalidatePath('/applications')
  return ok({ id: stage.id }, 'Stage updated.')
}

export async function deleteStage(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = deleteStageSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const stage = await prisma.applicationStage.findFirst({
    where: { id: parsed.data.id, userId },
    include: { _count: { select: { applications: { where: NOT_DELETED } } } },
  })
  if (!stage) return fail('Stage not found.', 404)

  const remaining = await prisma.applicationStage.count({
    where: { userId, id: { not: stage.id } },
  })
  if (remaining === 0) return fail('Keep at least one pipeline stage.', 422)

  if (stage._count.applications > 0) {
    if (!parsed.data.moveToStageId) {
      return fail('Move applications to another stage before deleting.', 422)
    }
    if (parsed.data.moveToStageId === stage.id) {
      return fail('Choose a different stage for those applications.', 422)
    }
    const target = await prisma.applicationStage.findFirst({
      where: { id: parsed.data.moveToStageId, userId },
    })
    if (!target) return fail('Target stage not found.', 404)

    await prisma.$transaction(async (tx) => {
      const apps = await tx.application.findMany({
        where: { userId, stageId: stage.id, ...NOT_DELETED },
        select: { id: true },
      })
      for (const app of apps) {
        await tx.application.update({
          where: { id: app.id },
          data: { stageId: target.id },
        })
        await tx.applicationStatusHistory.create({
          data: {
            userId,
            applicationId: app.id,
            fromStageId: stage.id,
            toStageId: target.id,
            note: `Stage “${stage.name}” removed; moved automatically.`,
          },
        })
      }
      // toStage has onDelete: Restrict — re-point history before delete.
      await tx.applicationStatusHistory.updateMany({
        where: { toStageId: stage.id },
        data: { toStageId: target.id },
      })
      await tx.applicationStatusHistory.updateMany({
        where: { fromStageId: stage.id },
        data: { fromStageId: null },
      })
      await tx.applicationStage.delete({ where: { id: stage.id } })
    })
  } else {
    const anyOther = await prisma.applicationStage.findFirst({
      where: { userId, id: { not: stage.id } },
      select: { id: true },
    })
    if (!anyOther) return fail('Keep at least one pipeline stage.', 422)

    await prisma.$transaction(async (tx) => {
      await tx.applicationStatusHistory.updateMany({
        where: { toStageId: stage.id },
        data: { toStageId: anyOther.id },
      })
      await tx.applicationStatusHistory.updateMany({
        where: { fromStageId: stage.id },
        data: { fromStageId: null },
      })
      await tx.applicationStage.delete({ where: { id: stage.id } })
    })
  }

  revalidatePath('/pipeline')
  revalidatePath('/applications')
  revalidatePath('/dashboard')
  return ok({ id: stage.id }, 'Stage deleted.')
}

export async function reorderStages(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = reorderStagesSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const stages = await prisma.applicationStage.findMany({
    where: { userId },
    select: { id: true },
  })
  const owned = new Set(stages.map((s) => s.id))
  if (
    parsed.data.orderedIds.length !== owned.size ||
    parsed.data.orderedIds.some((id) => !owned.has(id))
  ) {
    return fail('Invalid stage order.', 422)
  }

  await prisma.$transaction(
    parsed.data.orderedIds.map((id, index) =>
      prisma.applicationStage.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  )

  revalidatePath('/pipeline')
  revalidatePath('/applications')
  return ok({ id: userId }, 'Stages reordered.')
}
