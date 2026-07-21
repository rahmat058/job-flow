import 'server-only'
import prisma from '@/lib/prisma'
import { DEFAULT_JOB_SOURCES, DEFAULT_STAGES } from '@/lib/onboarding/defaults'

/** Clone PRD default stages + job sources onto a newly registered user. */
export async function provisionNewUserWorkspace(userId: string) {
  await prisma.$transaction([
    prisma.applicationStage.createMany({
      data: DEFAULT_STAGES.map((stage) => ({ userId, ...stage })),
      skipDuplicates: true,
    }),
    prisma.jobSource.createMany({
      data: DEFAULT_JOB_SOURCES.map((source) => ({
        userId,
        name: source.name,
        slug: source.slug,
        isSystem: true,
      })),
      skipDuplicates: true,
    }),
  ])
}
