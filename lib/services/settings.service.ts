import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { applicationSettingsSchema, deleteAccountSchema, profileSettingsSchema } from '@/schemas/settings.schema'
import { parseCommaSeparatedList } from '@/schemas/shared'

export async function getSettings(userId: string) {
  return prisma.user.findFirst({
    where: { id: userId, ...NOT_DELETED },
    include: { profile: true },
  })
}

export async function updateProfileSettings(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const payload =
    raw && typeof raw === 'object' && 'email' in raw
      ? (({ email: _email, ...rest }) => rest)(raw as { email?: string } & Record<string, unknown>)
      : raw

  const parsed = profileSettingsSchema.safeParse(payload)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const user = await prisma.user.findFirst({ where: { id: userId, ...NOT_DELETED } })
  if (!user) return fail('Account not found.', 404)

  const data = parsed.data

  const profileData = {
    professionalTitle: data.professionalTitle ?? null,
    currentLocation: data.currentLocation ?? null,
    preferredLocations: parseCommaSeparatedList(data.preferredLocations),
    remotePreference: data.remotePreference ?? null,
    primaryTechnologies: parseCommaSeparatedList(data.primaryTechnologies),
    targetRoles: parseCommaSeparatedList(data.targetRoles),
    preferredEmploymentType: data.preferredEmploymentType ?? null,
    bio: data.bio ?? null,
    linkedInUrl: data.linkedInUrl ?? null,
    portfolioUrl: data.portfolioUrl ?? null,
    githubUrl: data.githubUrl ?? null,
    yearsOfExperience: data.yearsOfExperience ? Number(data.yearsOfExperience) : null,
    expectedSalaryMin: data.expectedSalaryMin ? Number(data.expectedSalaryMin) : null,
    expectedSalaryMax: data.expectedSalaryMax ? Number(data.expectedSalaryMax) : null,
    expectedSalaryCurrency: data.expectedSalaryCurrency?.toUpperCase() ?? null,
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        image: data.image ?? null,
      },
    }),
    prisma.userProfile.upsert({
      where: { userId },
      create: { userId, ...profileData },
      update: profileData,
    }),
  ])

  revalidatePath('/settings')
  revalidatePath('/settings/profile')
  revalidatePath('/dashboard')
  return ok({ id: userId }, 'Profile updated.')
}

export async function updateApplicationSettings(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = applicationSettingsSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const user = await prisma.user.findFirst({ where: { id: userId, ...NOT_DELETED } })
  if (!user) return fail('Account not found.', 404)

  const data = parsed.data
  await prisma.user.update({
    where: { id: userId },
    data: {
      timezone: data.timezone,
      dateFormat: data.dateFormat,
      timeFormat: data.timeFormat,
    },
  })

  revalidatePath('/settings')
  revalidatePath('/settings/profile')
  revalidatePath('/dashboard')
  revalidatePath('/applications')
  revalidatePath('/interviews')
  revalidatePath('/tasks')
  return ok({ id: userId }, 'Application settings updated.')
}

export async function deleteAccount(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = deleteAccountSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const user = await prisma.user.findFirst({ where: { id: userId, ...NOT_DELETED } })
  if (!user) return fail('Account not found.', 404)

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        email: `deleted+${userId}@jobflow.invalid`,
        passwordHash: null,
        image: null,
      },
    }),
  ])

  return ok({ id: userId }, 'Account deleted.')
}

/** @deprecated Prefer updateProfileSettings */
export async function updateSettings(userId: string, raw: unknown) {
  return updateProfileSettings(userId, raw)
}
