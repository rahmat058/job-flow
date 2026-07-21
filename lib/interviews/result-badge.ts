import type { VariantProps } from 'class-variance-authority'
import type { badgeVariants } from '@/components/ui/badge'

type BadgeStatus = NonNullable<VariantProps<typeof badgeVariants>['status']>

const RESULT_BADGE: Record<string, BadgeStatus> = {
  PENDING: 'pending',
  PASSED: 'passed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'noShow',
}

const RESULT_LABEL: Record<string, string> = {
  PENDING: 'Pending',
  PASSED: 'Passed',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No show',
}

export function mapInterviewResultToBadge(result: string): BadgeStatus {
  return RESULT_BADGE[result] ?? 'pending'
}

export function interviewResultLabel(result: string): string {
  return RESULT_LABEL[result] ?? result.replaceAll('_', ' ').toLowerCase()
}

export function interviewTypeLabel(type: string): string {
  return type
    .toLowerCase()
    .split('_')
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ')
}
