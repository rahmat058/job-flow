import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { logApplicationActivity } from '@/lib/services/activity.service'
import { contactFormSchema } from '@/schemas/contact.schema'
import { linkApplicationContactSchema } from '@/schemas/application-contact.schema'

function revalidateContactPaths(id?: string, companyId?: string | null) {
  revalidatePath('/contacts')
  revalidatePath('/companies')
  if (id) revalidatePath(`/contacts/${id}`)
  if (companyId) revalidatePath(`/companies/${companyId}`)
}

function revalidateApplicationContactPaths(applicationId: string, contactId?: string) {
  revalidatePath(`/applications/${applicationId}`)
  revalidatePath('/contacts')
  if (contactId) revalidatePath(`/contacts/${contactId}`)
}

export async function listContacts(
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
            { fullName: { contains: options.q, mode: 'insensitive' as const } },
            { jobTitle: { contains: options.q, mode: 'insensitive' as const } },
            { email: { contains: options.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const sortDir = options.sortDir ?? 'desc'
  const orderBy =
    options.sort === 'fullName'
      ? { fullName: sortDir }
      : options.sort === 'jobTitle'
        ? { jobTitle: sortDir }
        : { updatedAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.contact.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.contact.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: options.skip ?? 0,
          take: options.take,
          include: {
            company: { select: { id: true, name: true } },
            _count: { select: { applications: true } },
          },
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function getContact(userId: string, id: string) {
  return prisma.contact.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: {
          company: { select: { id: true, name: true } },
          applications: {
            where: { application: { userId, ...NOT_DELETED } },
            orderBy: { createdAt: 'desc' as const },
            include: {
              application: {
                select: {
                  id: true,
                  jobTitle: true,
                  company: { select: { name: true } },
                  stage: { select: { name: true, slug: true } },
                },
              },
            },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

async function findOwnedCompany(userId: string, companyId?: string) {
  if (!companyId) return null
  return prisma.company.findFirst({ where: { id: companyId, userId, ...NOT_DELETED } })
}

export async function createContact(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = contactFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  if (!(await findOwnedCompany(userId, data.companyId))) {
    return fail('Company not found.', 404)
  }

  const contact = await prisma.contact.create({
    data: {
      userId,
      fullName: data.fullName,
      jobTitle: data.jobTitle,
      email: data.email,
      phone: data.phone,
      linkedInUrl: data.linkedInUrl,
      contactType: data.contactType,
      companyId: data.companyId,
      notes: data.notes ?? null,
    },
  })

  revalidateContactPaths(contact.id, contact.companyId)
  return ok({ id: contact.id }, 'Contact created.')
}

export async function updateContact(userId: string, id: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = contactFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.contact.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Contact not found.', 404)

  const data = parsed.data
  if (!(await findOwnedCompany(userId, data.companyId))) {
    return fail('Company not found.', 404)
  }

  await prisma.contact.update({
    where: { id },
    data: {
      fullName: data.fullName,
      jobTitle: data.jobTitle,
      email: data.email,
      phone: data.phone,
      linkedInUrl: data.linkedInUrl,
      contactType: data.contactType,
      companyId: data.companyId,
      notes: data.notes ?? null,
    },
  })

  revalidateContactPaths(id, existing.companyId)
  revalidateContactPaths(id, data.companyId)
  return ok({ id }, 'Contact updated.')
}

export async function deleteContact(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.contact.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Contact not found.', 404)

  await prisma.contact.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateContactPaths(id, existing.companyId)
  return ok({ id }, 'Contact deleted.')
}

export async function listApplicationContacts(userId: string, applicationId: string) {
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return null

  return prisma.applicationContact.findMany(
    accelerateArgs(
      {
        where: { applicationId },
        orderBy: { createdAt: 'desc' as const },
        include: {
          contact: {
            select: {
              id: true,
              fullName: true,
              jobTitle: true,
              email: true,
              contactType: true,
              company: { select: { id: true, name: true } },
            },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function listLinkableContacts(userId: string, applicationId: string, companyId?: string | null) {
  const linked = await prisma.applicationContact.findMany({
    where: { applicationId },
    select: { contactId: true },
  })
  const linkedIds = linked.map((l) => l.contactId)

  return prisma.contact.findMany(
    accelerateArgs(
      {
        where: {
          userId,
          ...NOT_DELETED,
          ...(linkedIds.length ? { id: { notIn: linkedIds } } : {}),
          ...(companyId ? { companyId } : {}),
        },
        orderBy: { fullName: 'asc' as const },
        select: {
          id: true,
          fullName: true,
          jobTitle: true,
          contactType: true,
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function linkApplicationContact(
  userId: string,
  applicationId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = linkApplicationContactSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return fail('Application not found.', 404)

  const contact = await prisma.contact.findFirst({
    where: { id: parsed.data.contactId, userId, ...NOT_DELETED },
    select: { id: true, fullName: true, contactType: true },
  })
  if (!contact) return fail('Contact not found.', 404)

  const existing = await prisma.applicationContact.findUnique({
    where: {
      applicationId_contactId: {
        applicationId,
        contactId: parsed.data.contactId,
      },
    },
  })
  if (existing) return fail('Contact is already linked.', 409)

  const link = await prisma.applicationContact.create({
    data: {
      applicationId,
      contactId: parsed.data.contactId,
      roleNote: parsed.data.roleNote ?? null,
    },
  })

  await logApplicationActivity({
    userId,
    applicationId,
    type: 'RECRUITER_CONTACTED',
    title: `Contact linked: ${contact.fullName}`,
    description: parsed.data.roleNote || contact.contactType.replaceAll('_', ' ').toLowerCase(),
  })

  revalidateApplicationContactPaths(applicationId, contact.id)
  return ok({ id: link.id }, 'Contact linked.')
}

export async function unlinkApplicationContact(
  userId: string,
  applicationId: string,
  contactId: string,
): Promise<ServiceResult<{ id: string }>> {
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return fail('Application not found.', 404)

  const link = await prisma.applicationContact.findUnique({
    where: {
      applicationId_contactId: { applicationId, contactId },
    },
  })
  if (!link) return fail('Link not found.', 404)

  await prisma.applicationContact.delete({ where: { id: link.id } })
  revalidateApplicationContactPaths(applicationId, contactId)
  return ok({ id: link.id }, 'Contact unlinked.')
}
