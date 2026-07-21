import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import {
  resumeFormSchema,
  resumeMetaSchema,
  resumeVersionFormSchema,
} from '@/schemas/resume.schema'

function revalidateResumePaths(id?: string) {
  revalidatePath('/resumes')
  revalidatePath('/applications')
  if (id) revalidatePath(`/resumes/${id}`)
}

export async function listResumes(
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
            { targetRole: { contains: options.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const sortDir = options.sortDir ?? 'desc'
  const orderBy =
    options.sort === 'name'
      ? { name: sortDir }
      : options.sort === 'targetRole'
        ? { targetRole: sortDir }
        : { updatedAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.resume.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.resume.findMany(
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

/** Flat version options for application form pickers. */
export async function listResumeVersionOptions(userId: string) {
  const resumes = await prisma.resume.findMany(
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

  return resumes.flatMap((resume) =>
    resume.versions.map((v) => ({
      id: v.id,
      label: `${resume.name} · ${v.version}`,
      resumeId: resume.id,
    })),
  )
}

export async function getResume(userId: string, id: string) {
  return prisma.resume.findFirst(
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

export async function createResume(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = resumeFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const resume = await prisma.resume.create({
    data: {
      userId,
      name: data.name,
      targetRole: data.targetRole ?? null,
      notes: data.notes ?? null,
      versions: {
        create: {
          version: data.version,
          content: data.content ?? null,
          fileUrl: data.fileUrl ?? null,
          fileName: data.fileName ?? null,
          notes: data.versionNotes ?? null,
        },
      },
    },
  })

  revalidateResumePaths(resume.id)
  return ok({ id: resume.id }, 'Resume created.')
}

export async function updateResume(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = resumeMetaSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.resume.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Resume not found.', 404)

  const data = parsed.data
  await prisma.resume.update({
    where: { id },
    data: {
      name: data.name,
      targetRole: data.targetRole ?? null,
      notes: data.notes ?? null,
    },
  })

  revalidateResumePaths(id)
  return ok({ id }, 'Resume updated.')
}

export async function deleteResume(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.resume.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Resume not found.', 404)

  await prisma.resume.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateResumePaths(id)
  return ok({ id }, 'Resume deleted.')
}

export async function addResumeVersion(
  userId: string,
  resumeId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = resumeVersionFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId, ...NOT_DELETED } })
  if (!resume) return fail('Resume not found.', 404)

  const data = parsed.data
  const version = await prisma.resumeVersion.create({
    data: {
      resumeId,
      version: data.version,
      content: data.content ?? null,
      fileUrl: data.fileUrl ?? null,
      fileName: data.fileName ?? null,
      notes: data.notes ?? null,
    },
  })

  revalidateResumePaths(resumeId)
  return ok({ id: version.id }, 'Version added.')
}

export async function assertOwnedResumeVersion(userId: string, versionId?: string | null) {
  if (!versionId) return true
  const version = await prisma.resumeVersion.findFirst({
    where: { id: versionId, resume: { userId, ...NOT_DELETED } },
    select: { id: true },
  })
  return Boolean(version)
}
