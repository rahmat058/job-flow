import 'server-only'

import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export type FollowUpRecommendation = {
  id: string
  kind: 'stale_application' | 'post_interview' | 'closing_deadline' | 'overdue_task' | 'recruiter_followup'
  title: string
  reason: string
  href: string
  priority: 'high' | 'medium' | 'low'
}

/** Rule-based smart follow-ups (PRD §12). */
export async function listFollowUpRecommendations(
  userId: string,
  limit = 12,
): Promise<FollowUpRecommendation[]> {
  const now = new Date()
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7)
  const twoDaysAgo = new Date(now)
  twoDaysAgo.setUTCDate(twoDaysAgo.getUTCDate() - 2)
  const threeDaysAhead = new Date(now)
  threeDaysAhead.setUTCDate(threeDaysAhead.getUTCDate() + 3)

  const [staleApps, recentInterviews, closingSoon, overdueTasks, recruiterApps] = await Promise.all([
    prisma.application.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        updatedAt: { lte: sevenDaysAgo },
        stage: { isTerminal: false },
      },
      take: 8,
      orderBy: { updatedAt: 'asc' },
      select: {
        id: true,
        jobTitle: true,
        updatedAt: true,
        company: { select: { name: true } },
        stage: { select: { name: true } },
      },
    }),
    prisma.interview.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        scheduledAt: { lte: twoDaysAgo },
        result: 'PENDING',
      },
      take: 6,
      orderBy: { scheduledAt: 'asc' },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        application: {
          select: { id: true, jobTitle: true, company: { select: { name: true } } },
        },
      },
    }),
    prisma.application.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        closingDate: { gte: now, lte: threeDaysAhead },
      },
      take: 6,
      orderBy: { closingDate: 'asc' },
      select: {
        id: true,
        jobTitle: true,
        closingDate: true,
        company: { select: { name: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        userId,
        ...NOT_DELETED,
        status: { not: 'COMPLETED' },
        dueDate: { lt: now },
      },
      take: 6,
      orderBy: { dueDate: 'asc' },
      select: { id: true, title: true, dueDate: true },
    }),
    prisma.applicationContact.findMany({
      where: {
        application: {
          userId,
          ...NOT_DELETED,
          updatedAt: { lte: sevenDaysAgo },
          stage: { isTerminal: false },
        },
        contact: { contactType: 'RECRUITER', ...NOT_DELETED },
      },
      take: 6,
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        contact: { select: { fullName: true } },
        application: {
          select: { id: true, jobTitle: true, company: { select: { name: true } } },
        },
      },
    }),
  ])

  const items: FollowUpRecommendation[] = []

  for (const app of staleApps) {
    items.push({
      id: `stale-${app.id}`,
      kind: 'stale_application',
      title: `Follow up: ${app.jobTitle}`,
      reason: `No activity in 7+ days (${app.stage.name})${app.company ? ` · ${app.company.name}` : ''}`,
      href: `/applications/${app.id}`,
      priority: 'high',
    })
  }

  for (const interview of recentInterviews) {
    items.push({
      id: `post-interview-${interview.id}`,
      kind: 'post_interview',
      title: `Send thank-you: ${interview.title}`,
      reason: `Interview passed without a result note${
        interview.application.company ? ` · ${interview.application.company.name}` : ''
      }`,
      href: `/interviews/${interview.id}`,
      priority: 'high',
    })
  }

  for (const app of closingSoon) {
    items.push({
      id: `deadline-${app.id}`,
      kind: 'closing_deadline',
      title: `Closing soon: ${app.jobTitle}`,
      reason: `Application deadline within 3 days${app.company ? ` · ${app.company.name}` : ''}`,
      href: `/applications/${app.id}`,
      priority: 'medium',
    })
  }

  for (const task of overdueTasks) {
    items.push({
      id: `task-${task.id}`,
      kind: 'overdue_task',
      title: `Overdue task: ${task.title}`,
      reason: 'Task past due date',
      href: `/tasks/${task.id}`,
      priority: 'medium',
    })
  }

  for (const link of recruiterApps) {
    items.push({
      id: `recruiter-${link.id}`,
      kind: 'recruiter_followup',
      title: `Ping ${link.contact.fullName}`,
      reason: `Recruiter linked to stale ${link.application.jobTitle}`,
      href: `/applications/${link.application.id}`,
      priority: 'low',
    })
  }

  const priorityRank = { high: 0, medium: 1, low: 2 }
  items.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
  return items.slice(0, limit)
}
