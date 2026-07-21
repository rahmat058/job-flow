import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, COMPANY_CACHE, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { companyFormSchema } from '@/schemas/company.schema'

function revalidateCompanyPaths(id?: string) {
  revalidatePath('/dashboard')
  revalidatePath('/companies')
  revalidatePath('/applications')
  if (id) revalidatePath(`/companies/${id}`)
}

export async function listCompanies(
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
            { industry: { contains: options.q, mode: 'insensitive' as const } },
            { headquarters: { contains: options.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const sortDir = options.sortDir ?? 'desc'
  const orderBy =
    options.sort === 'name'
      ? { name: sortDir }
      : options.sort === 'industry'
        ? { industry: sortDir }
        : { updatedAt: sortDir }

  const [total, rows] = await Promise.all([
    prisma.company.count(accelerateArgs({ where }, COMPANY_CACHE)),
    prisma.company.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: options.skip ?? 0,
          take: options.take,
          include: {
            _count: {
              select: {
                applications: { where: NOT_DELETED },
              },
            },
          },
        },
        COMPANY_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function getCompany(userId: string, id: string) {
  return prisma.company.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: {
          applications: {
            where: NOT_DELETED,
            orderBy: { updatedAt: 'desc' as const },
            include: { stage: { select: { name: true, slug: true } } },
          },
          contacts: {
            where: NOT_DELETED,
            orderBy: { fullName: 'asc' as const },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createCompany(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = companyFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const data = parsed.data
  const company = await prisma.company.create({
    data: {
      userId,
      name: data.name,
      website: data.website ?? null,
      linkedInUrl: data.linkedInUrl ?? null,
      industry: data.industry || null,
      size: data.size || null,
      headquarters: data.headquarters || null,
      careersPage: data.careersPage ?? null,
      description: data.description || null,
      notes: data.notes || null,
    },
  })

  revalidateCompanyPaths(company.id)
  return ok({ id: company.id }, 'Company created.')
}

export async function updateCompany(userId: string, id: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = companyFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.company.findFirst({
    where: { id, userId, ...NOT_DELETED },
  })
  if (!existing) return fail('Company not found.', 404)

  const data = parsed.data
  await prisma.company.update({
    where: { id },
    data: {
      name: data.name,
      website: data.website ?? null,
      linkedInUrl: data.linkedInUrl ?? null,
      industry: data.industry || null,
      size: data.size || null,
      headquarters: data.headquarters || null,
      careersPage: data.careersPage ?? null,
      description: data.description || null,
      notes: data.notes || null,
    },
  })

  revalidateCompanyPaths(id)
  return ok({ id }, 'Company updated.')
}

export async function deleteCompany(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.company.findFirst({
    where: { id, userId, ...NOT_DELETED },
  })
  if (!existing) return fail('Company not found.', 404)

  await prisma.company.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  revalidateCompanyPaths(id)
  return ok({ id }, 'Company deleted.')
}
