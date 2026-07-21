import 'server-only'

import { revalidatePath } from 'next/cache'
import { accelerateArgs, APPLICATION_LIST_CACHE, PIPELINE_CACHE, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { firstZodIssue } from '@/lib/action-result'
import {
  applicationFormSchema,
  moveApplicationStageSchema,
  type ApplicationFormValues,
} from '@/schemas/application.schema'
import type { Prisma } from '@/app/generated/prisma/client'
import { assertOwnedCoverLetterVersion } from '@/lib/services/cover-letters.service'
import { assertOwnedResumeVersion } from '@/lib/services/resumes.service'
import { activityTypeForStageSlug, logApplicationActivity } from '@/lib/services/activity.service'

function revalidateApplicationPaths(id?: string) {
  revalidatePath('/dashboard')
  revalidatePath('/applications')
  revalidatePath('/pipeline')
  revalidatePath('/analytics')
  if (id) revalidatePath(`/applications/${id}`)
}

function parseOptionalInt(value?: string) {
  if (!value?.trim()) return null
  const n = Number(value)
  return Number.isFinite(n) ? Math.round(n) : null
}

function parseOptionalDate(value?: string) {
  if (!value?.trim()) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function mapEmployment(data: ApplicationFormValues) {
  const remoteType =
    data.remoteType === 'REMOTE' || data.remoteType === 'HYBRID' || data.remoteType === 'ONSITE'
      ? data.remoteType
      : null
  const employmentType =
    data.employmentType === 'FULL_TIME' ||
    data.employmentType === 'PART_TIME' ||
    data.employmentType === 'CONTRACT' ||
    data.employmentType === 'INTERNSHIP' ||
    data.employmentType === 'FREELANCE'
      ? data.employmentType
      : null
  return { remoteType, employmentType }
}

async function assertOwnedStage(userId: string, stageId: string) {
  return prisma.applicationStage.findFirst({ where: { id: stageId, userId } })
}

async function assertOwnedCompany(userId: string, companyId?: string) {
  if (!companyId) return true
  const company = await prisma.company.findFirst({
    where: { id: companyId, userId, ...NOT_DELETED },
  })
  return Boolean(company)
}

async function assertOwnedSource(userId: string, jobSourceId?: string) {
  if (!jobSourceId) return true
  const source = await prisma.jobSource.findFirst({
    where: { id: jobSourceId, userId },
  })
  return Boolean(source)
}

const applicationInclude = {
  company: { select: { id: true, name: true } },
  stage: { select: { id: true, name: true, slug: true, color: true } },
  jobSource: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ApplicationInclude

export type ApplicationListFilters = {
  q?: string
  stageId?: string
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  companyId?: string
  jobSourceId?: string
  remoteType?: 'REMOTE' | 'HYBRID' | 'ONSITE'
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'FREELANCE'
  location?: string
  appliedFrom?: string
  appliedTo?: string
  salaryMin?: string
  skill?: string
  resumeId?: string
}

export type ApplicationListQuery = ApplicationListFilters & {
  skip?: number
  take?: number
  sort?: string
  sortDir?: 'asc' | 'desc'
}

export async function listApplications(userId: string, filters: ApplicationListQuery = {}) {
  const salaryFloor = filters.salaryMin ? Number(filters.salaryMin) : undefined

  const where: Prisma.ApplicationWhereInput = {
    userId,
    ...NOT_DELETED,
    ...(filters.stageId ? { stageId: filters.stageId } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.companyId ? { companyId: filters.companyId } : {}),
    ...(filters.jobSourceId ? { jobSourceId: filters.jobSourceId } : {}),
    ...(filters.remoteType ? { remoteType: filters.remoteType } : {}),
    ...(filters.employmentType ? { employmentType: filters.employmentType } : {}),
    ...(filters.location ? { location: { contains: filters.location, mode: 'insensitive' } } : {}),
    ...(filters.appliedFrom || filters.appliedTo
      ? {
          appliedAt: {
            ...(filters.appliedFrom ? { gte: new Date(filters.appliedFrom) } : {}),
            ...(filters.appliedTo ? { lte: new Date(`${filters.appliedTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
    ...(salaryFloor != null && Number.isFinite(salaryFloor) ? { salaryMin: { gte: salaryFloor } } : {}),
    ...(filters.resumeId ? { resumeVersion: { resumeId: filters.resumeId } } : {}),
    ...(filters.skill
      ? {
          skills: {
            some: {
              skill: { name: { contains: filters.skill, mode: 'insensitive' } },
            },
          },
        }
      : {}),
    ...(filters.q
      ? {
          OR: [
            { jobTitle: { contains: filters.q, mode: 'insensitive' } },
            { company: { name: { contains: filters.q, mode: 'insensitive' } } },
            { location: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const sortDir = filters.sortDir ?? 'desc'
  const orderBy: Prisma.ApplicationOrderByWithRelationInput =
    filters.sort === 'jobTitle'
      ? { jobTitle: sortDir }
      : filters.sort === 'location'
        ? { location: sortDir }
        : filters.sort === 'priority'
          ? { priority: sortDir }
          : { updatedAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.application.count(accelerateArgs({ where }, APPLICATION_LIST_CACHE)),
    prisma.application.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: filters.skip ?? 0,
          take: filters.take,
          include: applicationInclude,
        },
        APPLICATION_LIST_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function getApplication(userId: string, id: string) {
  return prisma.application.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: {
          ...applicationInclude,
          statusHistory: {
            orderBy: { changedAt: 'desc' as const },
            include: {
              fromStage: { select: { name: true } },
              toStage: { select: { name: true } },
            },
          },
          activities: { orderBy: { occurredAt: 'desc' as const }, take: 30 },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createApplication(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = applicationFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const stage = await assertOwnedStage(userId, data.stageId)
  if (!stage) return fail('Invalid pipeline stage.', 400)
  if (!(await assertOwnedCompany(userId, data.companyId))) return fail('Invalid company.', 400)
  if (!(await assertOwnedSource(userId, data.jobSourceId))) return fail('Invalid job source.', 400)
  if (!(await assertOwnedResumeVersion(userId, data.resumeVersionId))) {
    return fail('Invalid resume version.', 400)
  }
  if (!(await assertOwnedCoverLetterVersion(userId, data.coverLetterVersionId))) {
    return fail('Invalid cover letter version.', 400)
  }

  const { remoteType, employmentType } = mapEmployment(data)

  const application = await prisma.$transaction(async (tx) => {
    const created = await tx.application.create({
      data: {
        userId,
        jobTitle: data.jobTitle,
        companyId: data.companyId ?? null,
        stageId: data.stageId,
        jobSourceId: data.jobSourceId ?? null,
        jobUrl: data.jobUrl ?? null,
        location: data.location || null,
        remoteType,
        employmentType,
        salaryMin: parseOptionalInt(data.salaryMin),
        salaryMax: parseOptionalInt(data.salaryMax),
        salaryCurrency: data.salaryCurrency || 'USD',
        appliedAt: parseOptionalDate(data.appliedAt),
        closingDate: parseOptionalDate(data.closingDate),
        priority: data.priority,
        resumeVersionId: data.resumeVersionId || null,
        coverLetterVersionId: data.coverLetterVersionId || null,
        jobDescription: data.jobDescription || null,
        requirements: data.requirements || null,
        responsibilities: data.responsibilities || null,
        benefits: data.benefits || null,
        personalNotes: data.personalNotes || null,
      },
    })

    await tx.applicationStatusHistory.create({
      data: {
        userId,
        applicationId: created.id,
        fromStageId: null,
        toStageId: data.stageId,
        note: 'Application created',
      },
    })

    await tx.applicationActivity.create({
      data: {
        userId,
        applicationId: created.id,
        type: 'APPLICATION_CREATED',
        title: `Created application: ${created.jobTitle}`,
        description: `Started in ${stage.name}`,
      },
    })

    return created
  })

  revalidateApplicationPaths(application.id)
  return ok({ id: application.id }, 'Application created.')
}

export async function updateApplication(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = applicationFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.application.findFirst({
    where: { id, userId, ...NOT_DELETED },
  })
  if (!existing) return fail('Application not found.', 404)

  const data = parsed.data
  const stage = await assertOwnedStage(userId, data.stageId)
  if (!stage) return fail('Invalid pipeline stage.', 400)
  if (!(await assertOwnedCompany(userId, data.companyId))) return fail('Invalid company.', 400)
  if (!(await assertOwnedSource(userId, data.jobSourceId))) return fail('Invalid job source.', 400)
  if (!(await assertOwnedResumeVersion(userId, data.resumeVersionId))) {
    return fail('Invalid resume version.', 400)
  }
  if (!(await assertOwnedCoverLetterVersion(userId, data.coverLetterVersionId))) {
    return fail('Invalid cover letter version.', 400)
  }

  const stageChanged = existing.stageId !== data.stageId
  const { remoteType, employmentType } = mapEmployment(data)

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: existing.id },
      data: {
        jobTitle: data.jobTitle,
        companyId: data.companyId ?? null,
        stageId: data.stageId,
        jobSourceId: data.jobSourceId ?? null,
        jobUrl: data.jobUrl ?? null,
        location: data.location || null,
        remoteType,
        employmentType,
        salaryMin: parseOptionalInt(data.salaryMin),
        salaryMax: parseOptionalInt(data.salaryMax),
        salaryCurrency: data.salaryCurrency || 'USD',
        appliedAt: parseOptionalDate(data.appliedAt),
        closingDate: parseOptionalDate(data.closingDate),
        priority: data.priority,
        resumeVersionId: data.resumeVersionId || null,
        coverLetterVersionId: data.coverLetterVersionId || null,
        jobDescription: data.jobDescription || null,
        requirements: data.requirements || null,
        responsibilities: data.responsibilities || null,
        benefits: data.benefits || null,
        personalNotes: data.personalNotes || null,
      },
    })

    if (stageChanged) {
      await tx.applicationStatusHistory.create({
        data: {
          userId,
          applicationId: existing.id,
          fromStageId: existing.stageId,
          toStageId: data.stageId,
          note: 'Stage updated from application form',
        },
      })
      await tx.applicationActivity.create({
        data: {
          userId,
          applicationId: existing.id,
          type: 'STATUS_CHANGED',
          title: `Moved to ${stage.name}`,
          description: `Stage changed for ${existing.jobTitle}`,
        },
      })
      const richType = activityTypeForStageSlug(stage.slug)
      if (richType) {
        await logApplicationActivity(
          {
            userId,
            applicationId: existing.id,
            type: richType,
            title:
              richType === 'OFFER_RECEIVED'
                ? `Offer received for ${existing.jobTitle}`
                : richType === 'REJECTION_RECEIVED'
                  ? `Rejection recorded for ${existing.jobTitle}`
                  : `Assessment stage: ${existing.jobTitle}`,
            description: `Moved to ${stage.name}`,
          },
          tx,
        )
      }
    }
  })

  revalidateApplicationPaths(id)
  return ok({ id }, 'Application updated.')
}

export async function deleteApplication(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.application.findFirst({
    where: { id, userId, ...NOT_DELETED },
  })
  if (!existing) return fail('Application not found.', 404)

  await prisma.application.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  revalidateApplicationPaths(id)
  return ok({ id }, 'Application deleted.')
}

export async function moveApplicationStage(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string; stageId: string }>> {
  const parsed = moveApplicationStageSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const { applicationId, toStageId, note } = parsed.data
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    include: { stage: true },
  })
  if (!application) return fail('Application not found.', 404)

  if (application.stageId === toStageId) {
    return ok({ id: applicationId, stageId: toStageId }, 'Already in that stage.')
  }

  const toStage = await assertOwnedStage(userId, toStageId)
  if (!toStage) return fail('Invalid pipeline stage.', 400)

  await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id: application.id },
      data: { stageId: toStageId },
    })
    await tx.applicationStatusHistory.create({
      data: {
        userId,
        applicationId: application.id,
        fromStageId: application.stageId,
        toStageId,
        note: note || null,
      },
    })
    await tx.applicationActivity.create({
      data: {
        userId,
        applicationId: application.id,
        type: 'STATUS_CHANGED',
        title: `${application.stage.name} → ${toStage.name}`,
        description: note || `Moved ${application.jobTitle}`,
      },
    })
    const richType = activityTypeForStageSlug(toStage.slug)
    if (richType) {
      await logApplicationActivity(
        {
          userId,
          applicationId: application.id,
          type: richType,
          title:
            richType === 'OFFER_RECEIVED'
              ? `Offer received for ${application.jobTitle}`
              : richType === 'REJECTION_RECEIVED'
                ? `Rejection recorded for ${application.jobTitle}`
                : `Assessment stage: ${application.jobTitle}`,
          description: note || `Moved to ${toStage.name}`,
        },
        tx,
      )
    }
  })

  revalidateApplicationPaths(applicationId)
  return ok({ id: applicationId, stageId: toStageId }, `Moved to ${toStage.name}.`)
}

export async function getPipelineBoard(userId: string) {
  const [stages, applications] = await Promise.all([
    prisma.applicationStage.findMany(
      accelerateArgs(
        {
          where: { userId },
          orderBy: { sortOrder: 'asc' as const },
        },
        PIPELINE_CACHE,
      ),
    ),
    prisma.application.findMany(
      accelerateArgs(
        {
          where: { userId, ...NOT_DELETED },
          include: {
            company: { select: { name: true } },
            stage: { select: { slug: true } },
          },
          orderBy: { updatedAt: 'desc' as const },
        },
        PIPELINE_CACHE,
      ),
    ),
  ])

  return stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    slug: stage.slug,
    color: stage.color,
    cards: applications
      .filter((app) => app.stageId === stage.id)
      .map((app) => ({
        id: app.id,
        jobTitle: app.jobTitle,
        companyName: app.company?.name ?? 'No company',
        stageId: app.stageId,
        stageSlug: app.stage.slug,
        location: app.location ?? '—',
        priority: app.priority,
      })),
  }))
}
