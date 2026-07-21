import type { ActivityType } from '@/app/generated/prisma/client'

/** Map default pipeline stage slugs to richer activity types when applicable. */
export function activityTypeForStageSlug(slug: string): ActivityType | null {
  switch (slug) {
    case 'offer':
    case 'accepted':
      return 'OFFER_RECEIVED'
    case 'rejected':
      return 'REJECTION_RECEIVED'
    case 'assessment':
      return 'ASSESSMENT_RECEIVED'
    default:
      return null
  }
}
