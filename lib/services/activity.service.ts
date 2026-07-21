import 'server-only'

import type { ActivityType, Prisma } from '@/app/generated/prisma/client'
import prisma from '@/lib/prisma'
export { activityTypeForStageSlug } from '@/lib/activity/stage-activity'

type ActivityInput = {
  userId: string
  applicationId: string
  type: ActivityType
  title: string
  description?: string | null
  metadata?: Prisma.InputJsonValue
  occurredAt?: Date
}

/** Append a typed activity row on an application timeline. */
export async function logApplicationActivity(
  input: ActivityInput,
  tx: Prisma.TransactionClient | typeof prisma = prisma,
) {
  return tx.applicationActivity.create({
    data: {
      userId: input.userId,
      applicationId: input.applicationId,
      type: input.type,
      title: input.title,
      description: input.description ?? null,
      metadata: input.metadata,
      occurredAt: input.occurredAt ?? new Date(),
    },
  })
}
