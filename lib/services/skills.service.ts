import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { computeSkillMatch } from '@/lib/skills/match'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { slugify } from '@/lib/utils/slug'
import { applicationSkillFormSchema, updateUserSkillSchema, userSkillFormSchema } from '@/schemas/skill.schema'

function revalidateSkills(applicationId?: string) {
  revalidatePath('/skills')
  revalidatePath('/settings/profile')
  if (applicationId) revalidatePath(`/applications/${applicationId}`)
}

async function findOrCreateSkill(name: string) {
  const trimmed = name.trim()
  const slug = slugify(trimmed) || 'skill'
  const existing = await prisma.skill.findFirst({
    where: { OR: [{ slug }, { name: { equals: trimmed, mode: 'insensitive' } }] },
  })
  if (existing) return existing

  try {
    return await prisma.skill.create({
      data: { name: trimmed, slug, category: null },
    })
  } catch {
    // Race on unique slug — re-read
    const again = await prisma.skill.findUnique({ where: { slug } })
    if (again) return again
    throw new Error('Could not create skill.')
  }
}

export async function listSkillCatalog(q?: string) {
  return prisma.skill.findMany(
    accelerateArgs(
      {
        where: q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' as const } },
                { category: { contains: q, mode: 'insensitive' as const } },
              ],
            }
          : undefined,
        orderBy: { name: 'asc' as const },
        take: 100,
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function listUserSkills(userId: string) {
  return prisma.userSkill.findMany(
    accelerateArgs(
      {
        where: { userId },
        include: { skill: true },
        orderBy: [{ proficiency: 'desc' as const }, { createdAt: 'desc' as const }],
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function addUserSkill(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = userSkillFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const skill = await findOrCreateSkill(parsed.data.skillName)
  const existing = await prisma.userSkill.findUnique({
    where: { userId_skillId: { userId, skillId: skill.id } },
  })
  if (existing) return fail('That skill is already on your profile.', 409)

  const row = await prisma.userSkill.create({
    data: {
      userId,
      skillId: skill.id,
      proficiency: parsed.data.proficiency,
      yearsUsed: parsed.data.yearsUsed ? Number(parsed.data.yearsUsed) : null,
    },
  })

  revalidateSkills()
  return ok({ id: row.id }, 'Skill added.')
}

export async function updateUserSkill(
  userId: string,
  id: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = updateUserSkillSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const existing = await prisma.userSkill.findFirst({ where: { id, userId } })
  if (!existing) return fail('Skill not found.', 404)

  await prisma.userSkill.update({
    where: { id },
    data: {
      proficiency: parsed.data.proficiency,
      yearsUsed: parsed.data.yearsUsed ? Number(parsed.data.yearsUsed) : null,
    },
  })

  revalidateSkills()
  return ok({ id }, 'Skill updated.')
}

export async function removeUserSkill(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.userSkill.findFirst({ where: { id, userId } })
  if (!existing) return fail('Skill not found.', 404)

  await prisma.userSkill.delete({ where: { id } })
  revalidateSkills()
  return ok({ id }, 'Skill removed.')
}

export async function listApplicationSkills(userId: string, applicationId: string) {
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return null

  return prisma.applicationSkill.findMany({
    where: { applicationId },
    include: { skill: true },
    orderBy: [{ kind: 'asc' }, { createdAt: 'asc' }],
  })
}

export async function getApplicationSkillMatch(userId: string, applicationId: string) {
  const [jobSkills, userSkills] = await Promise.all([
    listApplicationSkills(userId, applicationId),
    listUserSkills(userId),
  ])
  if (!jobSkills) return null

  const refs = jobSkills.map((row) => ({
    skillId: row.skillId,
    name: row.skill.name,
    kind: row.kind,
  }))
  const match = computeSkillMatch(
    refs,
    userSkills.map((s) => s.skillId),
  )

  return { jobSkills, userSkills, match }
}

export async function addApplicationSkill(
  userId: string,
  applicationId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string }>> {
  const parsed = applicationSkillFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)

  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return fail('Application not found.', 404)

  const skill = await findOrCreateSkill(parsed.data.skillName)
  const existing = await prisma.applicationSkill.findUnique({
    where: {
      applicationId_skillId_kind: {
        applicationId,
        skillId: skill.id,
        kind: parsed.data.kind,
      },
    },
  })
  if (existing) return fail('That skill is already listed for this kind.', 409)

  const row = await prisma.applicationSkill.create({
    data: {
      applicationId,
      skillId: skill.id,
      kind: parsed.data.kind,
    },
  })

  revalidateSkills(applicationId)
  return ok({ id: row.id }, 'Job skill added.')
}

export async function removeApplicationSkill(
  userId: string,
  applicationId: string,
  skillRowId: string,
): Promise<ServiceResult<{ id: string }>> {
  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId, ...NOT_DELETED },
    select: { id: true },
  })
  if (!application) return fail('Application not found.', 404)

  const row = await prisma.applicationSkill.findFirst({
    where: { id: skillRowId, applicationId },
  })
  if (!row) return fail('Skill not found.', 404)

  await prisma.applicationSkill.delete({ where: { id: skillRowId } })
  revalidateSkills(applicationId)
  return ok({ id: skillRowId }, 'Job skill removed.')
}
