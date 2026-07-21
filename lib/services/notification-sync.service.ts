import 'server-only'

import { addDays, startOfDay, subDays } from 'date-fns'
import type { NotificationType } from '@/app/generated/prisma/client'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

type Candidate = {
  type: NotificationType
  title: string
  body: string
  href: string
  applicationId?: string | null
  /** Dedup key within a sync window */
  key: string
}

/**
 * Generate rule-based notifications (interview soon, deadlines, follow-ups, overdue tasks).
 * Idempotent: skips candidates that already have an unread (or recent) matching href+title.
 */
export async function syncUserNotifications(userId: string): Promise<{ created: number }> {
  const now = new Date()
  const today = startOfDay(now)
  const inTwoDays = addDays(today, 2)
  const inThreeDays = addDays(today, 3)
  const sevenDaysAgo = subDays(now, 7)
  const lookback = subDays(now, 14)

  const [interviewsSoon, closingSoon, staleApps, overdueTasks, existing] = await Promise.all([
    prisma.interview.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        result: 'PENDING',
        scheduledAt: { gte: now, lte: inTwoDays },
      },
      take: 20,
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        applicationId: true,
        application: {
          select: { jobTitle: true, company: { select: { name: true } } },
        },
      },
    }),
    prisma.application.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        closingDate: { gte: today, lte: inThreeDays },
        stage: { isTerminal: false },
      },
      take: 20,
      select: {
        id: true,
        jobTitle: true,
        closingDate: true,
        company: { select: { name: true } },
      },
    }),
    prisma.application.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        updatedAt: { lte: sevenDaysAgo },
        stage: { isTerminal: false },
      },
      take: 12,
      orderBy: { updatedAt: 'asc' },
      select: {
        id: true,
        jobTitle: true,
        company: { select: { name: true } },
        stage: { select: { name: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        status: { notIn: ['COMPLETED', 'CANCELLED'] },
        dueDate: { lt: today },
      },
      take: 12,
      select: { id: true, title: true, dueDate: true, applicationId: true },
    }),
    prisma.notification.findMany({
      where: {
        userId,
        createdAt: { gte: lookback },
      },
      select: { title: true, href: true, isRead: true },
    }),
  ])

  const existingKeys = new Set(existing.map((n) => `${n.title}::${n.href ?? ''}`))

  const candidates: Candidate[] = []

  for (const interview of interviewsSoon) {
    const company = interview.application.company?.name
    const href = `/interviews/${interview.id}`
    const title = `Interview soon: ${interview.title}`
    candidates.push({
      key: `${title}::${href}`,
      type: 'INTERVIEW',
      title,
      body: [
        company ? `${company} ·` : null,
        interview.application.jobTitle,
        `· ${interview.scheduledAt.toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      ]
        .filter(Boolean)
        .join(' '),
      href,
      applicationId: interview.applicationId,
    })
  }

  for (const app of closingSoon) {
    const href = `/applications/${app.id}`
    const title = `Deadline approaching: ${app.jobTitle}`
    candidates.push({
      key: `${title}::${href}`,
      type: 'DEADLINE',
      title,
      body: [app.company?.name, app.closingDate ? `closes ${app.closingDate.toISOString().slice(0, 10)}` : null]
        .filter(Boolean)
        .join(' · '),
      href,
      applicationId: app.id,
    })
  }

  for (const app of staleApps) {
    const href = `/applications/${app.id}`
    const title = `Follow up: ${app.jobTitle}`
    candidates.push({
      key: `${title}::${href}`,
      type: 'FOLLOW_UP',
      title,
      body: [app.company?.name, app.stage.name, '— no update in 7+ days'].filter(Boolean).join(' · '),
      href,
      applicationId: app.id,
    })
  }

  for (const task of overdueTasks) {
    const href = `/tasks/${task.id}`
    const title = `Overdue task: ${task.title}`
    candidates.push({
      key: `${title}::${href}`,
      type: 'REMINDER',
      title,
      body: task.dueDate ? `Due ${task.dueDate.toISOString().slice(0, 10)}` : 'Past due',
      href,
      applicationId: task.applicationId,
    })
  }

  const toCreate = candidates.filter((c) => !existingKeys.has(c.key)).slice(0, 25)
  if (toCreate.length === 0) return { created: 0 }

  await prisma.notification.createMany({
    data: toCreate.map((c) => ({
      userId,
      type: c.type,
      title: c.title,
      body: c.body,
      href: c.href,
      applicationId: c.applicationId ?? null,
    })),
  })

  return { created: toCreate.length }
}
