'use client'

import { cn } from '@/lib/utils/cn'
import { cva, type VariantProps } from 'class-variance-authority'
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from 'lucide-react'

const alertVariants = cva('flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-body', {
  variants: {
    variant: {
      success: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
      info: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
      warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
      error: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    },
  },
  defaultVariants: {
    variant: 'info',
  },
})

const alertIcon = {
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
} as const

export type AlertProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof alertVariants> & {
    onDismiss?: () => void
  }

export function Alert({ className, variant = 'info', children, onDismiss, ...props }: AlertProps) {
  const Icon = alertIcon[variant ?? 'info']

  return (
    <div role="alert" className={cn(alertVariants({ variant }), className)} {...props}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-0.5 opacity-70 hover:opacity-100"
          aria-label="Dismiss">
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

export { alertVariants }
