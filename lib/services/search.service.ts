import 'server-only'

import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import type { SearchHit } from '@/lib/search/types'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export type { SearchHit } from '@/lib/search/types'

const TAKE = 6

export async function globalSearch(userId: string, rawQuery: string): Promise<SearchHit[]> {
  const q = rawQuery.trim()
  if (q.length < 2) return []

  const mode = 'insensitive' as const
  const contains = { contains: q, mode }

  const [applications, companies, contacts, notes, skills, interviews, tasks] = await Promise.all([
    prisma.application.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            OR: [
              { jobTitle: contains },
              { location: contains },
              { jobDescription: contains },
              { requirements: contains },
              { personalNotes: contains },
              { company: { name: contains } },
            ],
          },
          take: TAKE,
          orderBy: { updatedAt: 'desc' as const },
          include: { company: { select: { name: true } } },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.company.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            OR: [{ name: contains }, { industry: contains }, { website: contains }],
          },
          take: TAKE,
          orderBy: { updatedAt: 'desc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.contact.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            OR: [{ fullName: contains }, { email: contains }, { jobTitle: contains }],
          },
          take: TAKE,
          orderBy: { updatedAt: 'desc' as const },
          include: { company: { select: { name: true } } },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.note.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            OR: [{ title: contains }, { content: contains }],
          },
          take: TAKE,
          orderBy: { updatedAt: 'desc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.userSkill.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            skill: { OR: [{ name: contains }, { category: contains }] },
          },
          take: TAKE,
          include: { skill: true },
        },
        USER_DATA_CACHE,
      ),
    ),
    prisma.interview.findMany(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            OR: [{ title: contains }, { location: contains }, { interviewNotes: contains }],
          },
          take: TAKE,
          orderBy: { scheduledAt: 'desc' as const },
          include: {
            application: { select: { jobTitle: true, company: { select: { name: true } } } },
          },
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
            OR: [{ title: contains }, { description: contains }],
          },
          take: TAKE,
          orderBy: { updatedAt: 'desc' as const },
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  const hits: SearchHit[] = []

  for (const row of applications) {
    hits.push({
      id: row.id,
      type: 'application',
      title: row.jobTitle,
      subtitle: row.company?.name ?? undefined,
      href: `/applications/${row.id}`,
    })
  }
  for (const row of companies) {
    hits.push({
      id: row.id,
      type: 'company',
      title: row.name,
      subtitle: row.industry ?? undefined,
      href: `/companies/${row.id}`,
    })
  }
  for (const row of contacts) {
    hits.push({
      id: row.id,
      type: 'contact',
      title: row.fullName,
      subtitle: row.company?.name ?? row.jobTitle ?? undefined,
      href: `/contacts/${row.id}`,
    })
  }
  for (const row of notes) {
    const href =
      row.entityType === 'APPLICATION' && row.applicationId
        ? `/applications/${row.applicationId}`
        : row.entityType === 'COMPANY' && row.companyId
          ? `/companies/${row.companyId}`
          : row.entityType === 'CONTACT' && row.contactId
            ? `/contacts/${row.contactId}`
            : row.entityType === 'INTERVIEW' && row.interviewId
              ? `/interviews/${row.interviewId}`
              : '/search'
    hits.push({
      id: row.id,
      type: 'note',
      title: row.title?.trim() || 'Untitled note',
      subtitle: row.content.slice(0, 80),
      href,
    })
  }
  for (const row of skills) {
    hits.push({
      id: row.id,
      type: 'skill',
      title: row.skill.name,
      subtitle: row.skill.category ?? 'Your skill',
      href: '/skills',
    })
  }
  for (const row of interviews) {
    hits.push({
      id: row.id,
      type: 'interview',
      title: row.title,
      subtitle: [row.application.company?.name, row.application.jobTitle].filter(Boolean).join(' · ') || undefined,
      href: `/interviews/${row.id}`,
    })
  }
  for (const row of tasks) {
    hits.push({
      id: row.id,
      type: 'task',
      title: row.title,
      subtitle: row.status,
      href: `/tasks/${row.id}`,
    })
  }

  return hits
}
