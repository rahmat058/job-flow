import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import type { Prisma } from '@/app/generated/prisma/client'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { savedViewFormSchema } from '@/schemas/saved-view.schema'

function revalidateSavedViewPaths() {
  revalidatePath('/applications')
}

export async function listSavedViews(userId: string) {
  return prisma.savedView.findMany(
    accelerateArgs(
      {
        where: { userId },
        orderBy: [{ isDefault: 'desc' as const }, { name: 'asc' as const }],
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createSavedView(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = savedViewFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const existing = await prisma.savedView.findUnique({
    where: { userId_name: { userId, name: data.name } },
  })
  if (existing) return fail('A saved view with that name already exists.', 409)

  if (data.isDefault) {
    await prisma.savedView.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    })
  }

  const view = await prisma.savedView.create({
    data: {
      userId,
      name: data.name,
      filters: data.filters as Prisma.InputJsonValue,
      isDefault: data.isDefault ?? false,
    },
  })

  revalidateSavedViewPaths()
  return ok({ id: view.id }, 'Saved view created.')
}

export async function deleteSavedView(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.savedView.findFirst({ where: { id, userId } })
  if (!existing) return fail('Saved view not found.', 404)

  await prisma.savedView.delete({ where: { id } })
  revalidateSavedViewPaths()
  return ok({ id }, 'Saved view deleted.')
}

export { filtersToSearchParams } from '@/lib/saved-views/filters'
