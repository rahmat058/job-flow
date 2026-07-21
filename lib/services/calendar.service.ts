import 'server-only'

import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export type CalendarEventKind = 'interview' | 'task' | 'deadline' | 'reminder'

export type CalendarEvent = {
  id: string
  kind: CalendarEventKind
  title: string
  startsAt: Date
  endsAt: Date | null
  href: string
  meta?: string | null
}

function startOfDay(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0))
}

function endOfDay(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999))
}

/** Expand range to cover a month grid (includes neighboring days for calendar cells). */
export function monthRange(anchor: Date) {
  const year = anchor.getUTCFullYear()
  const month = anchor.getUTCMonth()
  const first = new Date(Date.UTC(year, month, 1))
  const last = new Date(Date.UTC(year, month + 1, 0))
  const startPad = (first.getUTCDay() + 6) % 7 // Monday-based
  const endPad = (7 - ((last.getUTCDay() + 6) % 7) - 1 + 7) % 7
  const rangeStart = new Date(first)
  rangeStart.setUTCDate(first.getUTCDate() - startPad)
  const rangeEnd = new Date(last)
  rangeEnd.setUTCDate(last.getUTCDate() + endPad)
  return { rangeStart: startOfDay(rangeStart), rangeEnd: endOfDay(rangeEnd), first, last }
}

export function weekRange(anchor: Date) {
  const day = (anchor.getUTCDay() + 6) % 7
  const start = startOfDay(anchor)
  start.setUTCDate(start.getUTCDate() - day)
  const end = endOfDay(new Date(start))
  end.setUTCDate(start.getUTCDate() + 6)
  return { rangeStart: start, rangeEnd: end }
}

export async function listCalendarEvents(
  userId: string,
  rangeStart: Date,
  rangeEnd: Date,
): Promise<CalendarEvent[]> {
  const [interviews, tasks, deadlines, reminders] = await Promise.all([
    prisma.interview.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            scheduledAt: { gte: rangeStart, lte: rangeEnd },
          },
          select: {
            id: true,
            title: true,
            scheduledAt: true,
            endsAt: true,
            type: true,
            application: { select: { jobTitle: true, company: { select: { name: true } } } },
          },
          orderBy: { scheduledAt: 'asc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.task.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            dueDate: { gte: rangeStart, lte: rangeEnd },
          },
          select: {
            id: true,
            title: true,
            dueDate: true,
            status: true,
            priority: true,
          },
          orderBy: { dueDate: 'asc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.application.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            closingDate: { gte: rangeStart, lte: rangeEnd },
          },
          select: {
            id: true,
            jobTitle: true,
            closingDate: true,
            company: { select: { name: true } },
          },
          orderBy: { closingDate: 'asc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.reminder.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            remindAt: { gte: rangeStart, lte: rangeEnd },
          },
          select: {
            id: true,
            title: true,
            remindAt: true,
            applicationId: true,
            taskId: true,
            interviewId: true,
          },
          orderBy: { remindAt: 'asc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  const events: CalendarEvent[] = []

  for (const interview of interviews) {
    events.push({
      id: `interview-${interview.id}`,
      kind: 'interview',
      title: interview.title,
      startsAt: interview.scheduledAt,
      endsAt: interview.endsAt,
      href: `/interviews/${interview.id}`,
      meta: [interview.application.company?.name, interview.application.jobTitle]
        .filter(Boolean)
        .join(' · '),
    })
  }

  for (const task of tasks) {
    if (!task.dueDate) continue
    events.push({
      id: `task-${task.id}`,
      kind: 'task',
      title: task.title,
      startsAt: task.dueDate,
      endsAt: null,
      href: `/tasks/${task.id}`,
      meta: task.status === 'COMPLETED' ? 'Completed' : task.priority,
    })
  }

  for (const app of deadlines) {
    if (!app.closingDate) continue
    events.push({
      id: `deadline-${app.id}`,
      kind: 'deadline',
      title: `Deadline: ${app.jobTitle}`,
      startsAt: app.closingDate,
      endsAt: null,
      href: `/applications/${app.id}`,
      meta: app.company?.name ?? null,
    })
  }

  for (const reminder of reminders) {
    const href = reminder.interviewId
      ? `/interviews/${reminder.interviewId}`
      : reminder.taskId
        ? `/tasks/${reminder.taskId}`
        : reminder.applicationId
          ? `/applications/${reminder.applicationId}`
          : '/calendar'
    events.push({
      id: `reminder-${reminder.id}`,
      kind: 'reminder',
      title: reminder.title,
      startsAt: reminder.remindAt,
      endsAt: null,
      href,
      meta: 'Reminder',
    })
  }

  events.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
  return events
}
