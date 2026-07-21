import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import {
  coverLetterFormSchema,
  coverLetterMetaSchema,
  coverLetterVersionFormSchema,
} from '@/schemas/cover-letter.schema'

function revalidateCoverLetterPaths(id?: string) {
  revalidatePath('/cover-letters')
  revalidatePath('/applications')
  if (id) revalidatePath(`/cover-letters/${id}`)
}

export async function listCoverLetters(
  userId: string,
  options: {
    q?: string
    skip?: number
    take?: number
    sort?: string
    sortDir?: 'asc' | 'desc'
  } = {},
) {
  const where = {
    userId,
    ...NOT_DELETED,
    ...(options.q
      ? {
          OR: [
            { name: { contains: options.q, mode: 'insensitive' as const } },
            { tags: { has: options.q } },
          ],
        }
      : {}),
  }

  const sortDir = options.sortDir ?? 'desc'
  const orderBy = options.sort === 'name' ? { name: sortDir } : { updatedAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.coverLetter.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.coverLetter.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: options.skip ?? 0,
          take: options.take,
          include: {
            versions: {
              orderBy: { createdAt: 'desc' as const },
              take: 1,
              select: { id: true, version: true, createdAt: true },
            },
            _count: { select: { versions: true } },
          },
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function listCoverLetterVersionOptions(userId: string) {
  const letters = await prisma.coverLetter.findMany(
    accelerateArgs(
      {
        where: { userId, ...NOT_DELETED },
        orderBy: { name: 'asc' as const },
        select: {
          id: true,
          name: true,
          versions: {
            orderBy: { createdAt: 'desc' as const },
            select: { id: true, version: true },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )

  return letters.flatMap((letter) =>
    letter.versions.map((v) => ({
      id: v.id,
      label: `${letter.name} · ${v.version}`,
      coverLetterId: letter.id,
    })),
  )
}

export async function getCoverLetter(userId: string, id: string) {
  return prisma.coverLetter.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: {
          versions: {
            orderBy: { createdAt: 'desc' as const },
            include: {
              _count: { select: { applications: true } },
            },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createCoverLetter(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = coverLetterFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const letter = await prisma.coverLetter.create({
    data: {
      userId,
      name: data.name,
      tags: data.tags,
      versions: {
        create: {
          version: data.version,
          content: data.content,
          notes: data.versionNotes ?? null,
        },
      },
    },
  })

  revalidateCoverLetterPaths(letter.id)
  return ok({ id: letter.id }, 'Cover letter created.')
}

export async function updateCoverLetter(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = coverLetterMetaSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.coverLetter.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Cover letter not found.', 404)

  const data = parsed.data
  await prisma.coverLetter.update({
    where: { id },
    data: {
      name: data.name,
      tags: data.tags,
    },
  })

  revalidateCoverLetterPaths(id)
  return ok({ id }, 'Cover letter updated.')
}

export async function deleteCoverLetter(
  userId: string,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.coverLetter.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Cover letter not found.', 404)

  await prisma.coverLetter.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateCoverLetterPaths(id)
  return ok({ id }, 'Cover letter deleted.')
}

export async function addCoverLetterVersion(
  userId: string,
  coverLetterId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = coverLetterVersionFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const letter = await prisma.coverLetter.findFirst({
    where: { id: coverLetterId, userId, ...NOT_DELETED },
  })
  if (!letter) return fail('Cover letter not found.', 404)

  const data = parsed.data
  const version = await prisma.coverLetterVersion.create({
    data: {
      coverLetterId,
      version: data.version,
      content: data.content,
      notes: data.notes ?? null,
    },
  })

  revalidateCoverLetterPaths(coverLetterId)
  return ok({ id: version.id }, 'Version added.')
}

export async function assertOwnedCoverLetterVersion(userId: string, versionId?: string | null) {
  if (!versionId) return true
  const version = await prisma.coverLetterVersion.findFirst({
    where: { id: versionId, coverLetter: { userId, ...NOT_DELETED } },
    select: { id: true },
  })
  return Boolean(version)
}
