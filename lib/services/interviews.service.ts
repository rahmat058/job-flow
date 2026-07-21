import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { logApplicationActivity } from '@/lib/services/activity.service'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { interviewFormSchema } from '@/schemas/interview.schema'

function revalidateInterviewPaths(id?: string, applicationId?: string) {
  revalidatePath('/dashboard')
  revalidatePath('/interviews')
  if (id) revalidatePath(`/interviews/${id}`)
  if (applicationId) revalidatePath(`/applications/${applicationId}`)
}

function interviewData(data: ReturnType<typeof interviewFormSchema.parse>) {
  return {
    title: data.title,
    type: data.type,
    scheduledAt: new Date(data.scheduledAt),
    endsAt: data.endsAt ? new Date(data.endsAt) : null,
    timezone: data.timezone ?? null,
    meetingUrl: data.meetingUrl ?? null,
    location: data.location ?? null,
    preparationNotes: data.preparationNotes ?? null,
    interviewNotes: data.interviewNotes ?? null,
    result: data.result,
    applicationId: data.applicationId,
    checklistResearchCompany: data.checklistResearchCompany,
    checklistReviewJd: data.checklistReviewJd,
    checklistPrepareIntroduction: data.checklistPrepareIntroduction,
    checklistReviewCv: data.checklistReviewCv,
    checklistPracticeBehavioral: data.checklistPracticeBehavioral,
    checklistPrepareQuestions: data.checklistPrepareQuestions,
  }
}

async function ownsApplication(userId: string, applicationId: string) {
  return Boolean(
    await prisma.application.findFirst({ where: { id: applicationId, userId, ...NOT_DELETED }, select: { id: true } }),
  )
}

const applicationInclude = {
  application: { select: { id: true, jobTitle: true, company: { select: { name: true } } } },
} as const

export async function listInterviews(
  userId: string,
  options: {
    skip?: number
    take?: number
    sort?: string
    sortDir?: 'asc' | 'desc'
  } = {},
) {
  const where = { userId, ...NOT_DELETED }
  const sortDir = options.sortDir ?? 'asc'
  const orderBy =
    options.sort === 'title'
      ? { title: sortDir }
      : options.sort === 'result'
        ? { result: sortDir }
        : { scheduledAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.interview.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.interview.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: options.skip ?? 0,
          take: options.take,
          include: applicationInclude,
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function getInterview(userId: string, id: string) {
  return prisma.interview.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: applicationInclude,
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createInterview(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = interviewFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)
  if (!(await ownsApplication(userId, parsed.data.applicationId))) return fail('Application not found.', 404)
  const interview = await prisma.interview.create({ data: { userId, ...interviewData(parsed.data) } })
  await logApplicationActivity({
    userId,
    applicationId: interview.applicationId,
    type: 'INTERVIEW_SCHEDULED',
    title: `Interview scheduled: ${interview.title}`,
    description: `Type: ${interview.type.replaceAll('_', ' ').toLowerCase()}`,
    occurredAt: interview.scheduledAt,
  })
  revalidateInterviewPaths(interview.id, interview.applicationId)
  return ok({ id: interview.id }, 'Interview scheduled.')
}

export async function updateInterview(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = interviewFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)
  const existing = await prisma.interview.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Interview not found.', 404)
  if (!(await ownsApplication(userId, parsed.data.applicationId))) return fail('Application not found.', 404)
  const data = interviewData(parsed.data)
  await prisma.interview.update({ where: { id }, data })

  const completed = existing.result === 'PENDING' && data.result !== 'PENDING' && data.result !== 'CANCELLED'
  if (completed) {
    await logApplicationActivity({
      userId,
      applicationId: data.applicationId,
      type: 'INTERVIEW_COMPLETED',
      title: `Interview completed: ${data.title}`,
      description: `Result: ${data.result.replaceAll('_', ' ').toLowerCase()}`,
    })
  }

  revalidateInterviewPaths(id, data.applicationId)
  return ok({ id }, 'Interview updated.')
}

export async function deleteInterview(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.interview.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Interview not found.', 404)
  await prisma.interview.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateInterviewPaths(id)
  return ok({ id }, 'Interview deleted.')
}

export async function listUpcoming(userId: string, take = 5) {
  return prisma.interview.findMany({
    where: { userId, ...NOT_DELETED, scheduledAt: { gte: new Date() }, result: 'PENDING' },
    orderBy: { scheduledAt: 'asc' },
    take,
    include: applicationInclude,
  })
}
