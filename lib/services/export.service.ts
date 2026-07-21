import 'server-only'

import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

function csvEscape(value: string | number | null | undefined) {
  if (value == null) return ''
  const str = String(value)
  if (/[",\n\r]/.test(str)) return `"${str.replaceAll('"', '""')}"`
  return str
}

function toCsv<T extends Record<string, unknown>>(rows: T[], headers: (keyof T & string)[]) {
  const lines = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => csvEscape(row[h] as string | number | null | undefined)).join(',')),
  ]
  return lines.join('\n')
}

export async function exportApplicationsJson(userId: string) {
  const rows = await prisma.application.findMany({
    where: { userId, ...NOT_DELETED },
    orderBy: { updatedAt: 'desc' },
    include: {
      company: { select: { name: true } },
      stage: { select: { name: true, slug: true } },
      jobSource: { select: { name: true } },
    },
  })

  return rows.map((app) => ({
    id: app.id,
    jobTitle: app.jobTitle,
    company: app.company?.name ?? null,
    stage: app.stage.name,
    stageSlug: app.stage.slug,
    source: app.jobSource?.name ?? null,
    location: app.location,
    remoteType: app.remoteType,
    employmentType: app.employmentType,
    salaryMin: app.salaryMin,
    salaryMax: app.salaryMax,
    salaryCurrency: app.salaryCurrency,
    jobUrl: app.jobUrl,
    appliedAt: app.appliedAt?.toISOString() ?? null,
    closingDate: app.closingDate?.toISOString() ?? null,
    priority: app.priority,
    personalNotes: app.personalNotes,
    createdAt: app.createdAt.toISOString(),
    updatedAt: app.updatedAt.toISOString(),
  }))
}

export async function exportApplicationsCsv(userId: string) {
  const rows = await exportApplicationsJson(userId)
  return toCsv(rows, [
    'jobTitle',
    'company',
    'stage',
    'source',
    'location',
    'remoteType',
    'employmentType',
    'salaryMin',
    'salaryMax',
    'salaryCurrency',
    'jobUrl',
    'appliedAt',
    'closingDate',
    'priority',
    'personalNotes',
  ])
}

export async function exportCompaniesJson(userId: string) {
  const rows = await prisma.company.findMany({
    where: { userId, ...NOT_DELETED },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      website: true,
      linkedInUrl: true,
      industry: true,
      size: true,
      headquarters: true,
      description: true,
      careersPage: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return rows.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }))
}

export async function exportCompaniesCsv(userId: string) {
  const rows = await exportCompaniesJson(userId)
  return toCsv(rows, ['name', 'website', 'linkedInUrl', 'industry', 'size', 'headquarters', 'careersPage', 'notes'])
}

export async function exportContactsJson(userId: string) {
  const rows = await prisma.contact.findMany({
    where: { userId, ...NOT_DELETED },
    orderBy: { fullName: 'asc' },
    include: { company: { select: { name: true } } },
  })

  return rows.map((c) => ({
    id: c.id,
    fullName: c.fullName,
    jobTitle: c.jobTitle,
    company: c.company?.name ?? null,
    email: c.email,
    phone: c.phone,
    linkedInUrl: c.linkedInUrl,
    contactType: c.contactType,
    notes: c.notes,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }))
}

export async function exportContactsCsv(userId: string) {
  const rows = await exportContactsJson(userId)
  return toCsv(rows, ['fullName', 'jobTitle', 'company', 'email', 'phone', 'linkedInUrl', 'contactType', 'notes'])
}

export async function exportInterviewsJson(userId: string) {
  const rows = await prisma.interview.findMany({
    where: { userId, ...NOT_DELETED },
    orderBy: { scheduledAt: 'desc' },
    include: {
      application: {
        select: {
          jobTitle: true,
          company: { select: { name: true } },
        },
      },
    },
  })

  return rows.map((i) => ({
    id: i.id,
    title: i.title,
    type: i.type,
    result: i.result,
    scheduledAt: i.scheduledAt.toISOString(),
    endsAt: i.endsAt?.toISOString() ?? null,
    timezone: i.timezone,
    meetingUrl: i.meetingUrl,
    location: i.location,
    jobTitle: i.application.jobTitle,
    company: i.application.company?.name ?? null,
    preparationNotes: i.preparationNotes,
    interviewNotes: i.interviewNotes,
    createdAt: i.createdAt.toISOString(),
  }))
}

export async function exportInterviewsCsv(userId: string) {
  const rows = await exportInterviewsJson(userId)
  return toCsv(rows, [
    'title',
    'type',
    'result',
    'scheduledAt',
    'endsAt',
    'timezone',
    'meetingUrl',
    'location',
    'jobTitle',
    'company',
    'preparationNotes',
    'interviewNotes',
  ])
}
