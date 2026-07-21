import type { VariantProps } from 'class-variance-authority'
import type { badgeVariants } from '@/components/ui/badge'

type BadgeStatus = NonNullable<VariantProps<typeof badgeVariants>['status']>

const STATUS_BADGE: Record<string, BadgeStatus> = {
  PENDING: 'pending',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export function mapTaskStatusToBadge(status: string): BadgeStatus {
  return STATUS_BADGE[status] ?? 'pending'
}

export function taskStatusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status.replaceAll('_', ' ').toLowerCase()
}
