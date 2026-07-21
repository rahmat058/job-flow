import type { VariantProps } from 'class-variance-authority'
import type { badgeVariants } from '@/components/ui/badge'

/** Application pipeline badge statuses (excludes interview-result tones). */
export type StageBadgeStatus = Extract<
  NonNullable<VariantProps<typeof badgeVariants>['status']>,
  'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'onHold' | 'withdrawn'
>

export function mapStageToBadge(slug: string): StageBadgeStatus {
  if (slug.includes('screen')) return 'screening'
  if (slug.includes('interview')) return 'interview'
  if (slug.includes('offer') || slug === 'accepted') return 'offer'
  if (slug.includes('reject')) return 'rejected'
  if (slug.includes('withdraw')) return 'withdrawn'
  if (slug.includes('ghost') || slug.includes('hold')) return 'onHold'
  return 'applied'
}

export function remoteLabel(remoteType: string | null | undefined) {
  switch (remoteType) {
    case 'REMOTE':
      return 'Remote'
    case 'HYBRID':
      return 'Hybrid'
    case 'ONSITE':
      return 'On-site'
    default:
      return '—'
  }
}

export function employmentLabel(type: string | null | undefined) {
  switch (type) {
    case 'FULL_TIME':
      return 'Full-time'
    case 'PART_TIME':
      return 'Part-time'
    case 'CONTRACT':
      return 'Contract'
    case 'INTERNSHIP':
      return 'Internship'
    case 'FREELANCE':
      return 'Freelance'
    default:
      return '—'
  }
}

export function priorityLabel(priority: string | null | undefined) {
  switch (priority) {
    case 'LOW':
      return 'Low'
    case 'MEDIUM':
      return 'Medium'
    case 'HIGH':
      return 'High'
    case 'URGENT':
      return 'Urgent'
    default:
      return '—'
  }
}

const PRIORITY_BADGE: Record<string, NonNullable<VariantProps<typeof badgeVariants>['status']>> = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
}

export function mapPriorityToBadge(
  priority: string | null | undefined,
): NonNullable<VariantProps<typeof badgeVariants>['status']> {
  return PRIORITY_BADGE[priority ?? ''] ?? 'medium'
}

export function formatSalaryRange(
  min: number | null | undefined,
  max: number | null | undefined,
  currency: string | null | undefined,
) {
  if (min == null && max == null) return null
  const code = currency?.trim() || 'USD'
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(n)

  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`
  if (min != null) return `From ${fmt(min)}`
  return `Up to ${fmt(max!)}`
}
