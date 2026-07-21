import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { goalFormSchema } from '@/schemas/goal.schema'
import type { GoalMetric } from '@/app/generated/prisma/client'
export { goalMetricLabel } from '@/lib/goals/labels'

function revalidateGoalPaths(id?: string) {
  revalidatePath('/goals')
  revalidatePath('/dashboard')
  if (id) revalidatePath(`/goals/${id}`)
}

async function computeProgress(
  userId: string,
  metric: GoalMetric,
  periodStart: Date,
  periodEnd: Date,
  storedCurrent: number,
) {
  const end = new Date(periodEnd)
  end.setUTCHours(23, 59, 59, 999)

  if (metric === 'APPLICATIONS_PER_WEEK') {
    return prisma.application.count({
      where: {
        userId,
        ...NOT_DELETED,
        createdAt: { gte: periodStart, lte: end },
      },
    })
  }

  if (metric === 'RECRUITER_CONTACTS_PER_WEEK') {
    return prisma.contact.count({
      where: {
        userId,
        ...NOT_DELETED,
        contactType: 'RECRUITER',
        createdAt: { gte: periodStart, lte: end },
      },
    })
  }

  if (metric === 'NETWORKING_CONTACTS_PER_WEEK') {
    return prisma.contact.count({
      where: {
        userId,
        ...NOT_DELETED,
        contactType: { in: ['EMPLOYEE', 'REFERRAL', 'OTHER'] },
        createdAt: { gte: periodStart, lte: end },
      },
    })
  }

  // INTERVIEW_PREP_HOURS + CUSTOM — user-maintained currentValue
  return storedCurrent
}

export async function listGoals(userId: string) {
  const rows = await prisma.jobSearchGoal.findMany(
    accelerateArgs(
      {
        where: { userId },
        orderBy: { periodEnd: 'desc' as const },
      },
      USER_DATA_CACHE,
    ),
  )

  return Promise.all(
    rows.map(async (goal) => {
      const currentValue = await computeProgress(
        userId,
        goal.metric,
        goal.periodStart,
        goal.periodEnd,
        goal.currentValue,
      )
      return { ...goal, currentValue }
    }),
  )
}

export async function getGoal(userId: string, id: string) {
  const goal = await prisma.jobSearchGoal.findFirst({ where: { id, userId } })
  if (!goal) return null
  const currentValue = await computeProgress(
    userId,
    goal.metric,
    goal.periodStart,
    goal.periodEnd,
    goal.currentValue,
  )
  return { ...goal, currentValue }
}

export async function createGoal(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = goalFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const periodStart = new Date(`${data.periodStart}T00:00:00.000Z`)
  const periodEnd = new Date(`${data.periodEnd}T00:00:00.000Z`)
  if (periodEnd < periodStart) return fail('End date must be on or after start date.', 422)

  const goal = await prisma.jobSearchGoal.create({
    data: {
      userId,
      metric: data.metric,
      label: data.label ?? null,
      targetValue: Math.round(Number(data.targetValue)),
      currentValue: 0,
      periodStart,
      periodEnd,
    },
  })

  revalidateGoalPaths(goal.id)
  return ok({ id: goal.id }, 'Goal created.')
}

export async function updateGoal(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = goalFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.jobSearchGoal.findFirst({ where: { id, userId } })
  if (!existing) return fail('Goal not found.', 404)

  const data = parsed.data
  const periodStart = new Date(`${data.periodStart}T00:00:00.000Z`)
  const periodEnd = new Date(`${data.periodEnd}T00:00:00.000Z`)
  if (periodEnd < periodStart) return fail('End date must be on or after start date.', 422)

  await prisma.jobSearchGoal.update({
    where: { id },
    data: {
      metric: data.metric,
      label: data.label ?? null,
      targetValue: Math.round(Number(data.targetValue)),
      periodStart,
      periodEnd,
    },
  })

  revalidateGoalPaths(id)
  return ok({ id }, 'Goal updated.')
}

export async function updateGoalProgress(
  userId: string,
  id: string,
  currentValue: number,
): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.jobSearchGoal.findFirst({ where: { id, userId } })
  if (!existing) return fail('Goal not found.', 404)
  if (
    existing.metric !== 'CUSTOM' &&
    existing.metric !== 'INTERVIEW_PREP_HOURS'
  ) {
    return fail('Progress for this metric is calculated automatically.', 400)
  }

  await prisma.jobSearchGoal.update({
    where: { id },
    data: { currentValue: Math.max(0, Math.round(currentValue)) },
  })

  revalidateGoalPaths(id)
  return ok({ id }, 'Progress updated.')
}

export async function deleteGoal(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.jobSearchGoal.findFirst({ where: { id, userId } })
  if (!existing) return fail('Goal not found.', 404)

  await prisma.jobSearchGoal.delete({ where: { id } })
  revalidateGoalPaths(id)
  return ok({ id }, 'Goal deleted.')
}
