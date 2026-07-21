import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xsmall font-semibold capitalize',
  {
    variants: {
      status: {
        applied: 'bg-primary-100 text-primary-700',
        screening: 'bg-[#FEF3C7] text-[#B45309]',
        interview: 'bg-[#EDE9FE] text-purple',
        offer: 'bg-[#DCFCE7] text-[#15803D]',
        rejected: 'bg-[#FEE2E2] text-error',
        onHold: 'bg-[#FFF7ED] text-[#C2410C]',
        withdrawn: 'bg-neutral-100 text-neutral-600',
        /** Interview results */
        pending: 'bg-[#FEF3C7] text-[#B45309]',
        passed: 'bg-[#DCFCE7] text-[#15803D]',
        failed: 'bg-[#FEE2E2] text-error',
        cancelled: 'bg-neutral-100 text-neutral-600',
        noShow: 'bg-coral-100 text-coral-600',
        /** Task statuses */
        inProgress: 'bg-primary-100 text-primary-700',
        completed: 'bg-[#DCFCE7] text-[#15803D]',
        /** Priorities (applications + tasks) */
        low: 'bg-neutral-100 text-neutral-600',
        medium: 'bg-primary-100 text-primary-700',
        high: 'bg-coral-100 text-coral-600',
        urgent: 'bg-[#FEE2E2] text-error',
        /** Free-text labels (e.g. company industry) */
        industry: 'bg-[#E0F2FE] text-[#0369A1]',
      },
    },
    defaultVariants: {
      status: 'applied',
    },
  },
)

const statusLabel: Record<NonNullable<VariantProps<typeof badgeVariants>['status']>, string> = {
  applied: 'Applied',
  screening: 'Screening',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  onHold: 'On Hold',
  withdrawn: 'Withdrawn',
  pending: 'Pending',
  passed: 'Passed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  noShow: 'No show',
  inProgress: 'In progress',
  completed: 'Completed',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
  industry: 'Industry',
}

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    children?: React.ReactNode
  }

export function Badge({ className, status = 'applied', children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ status }), className)} {...props}>
      {children ?? statusLabel[status ?? 'applied']}
    </span>
  )
}

export { badgeVariants }
