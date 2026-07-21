'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'

const toastVariants = cva(
  ['flex w-full items-start gap-3 border bg-surface px-4 py-3.5 text-body shadow-level-3', 'rounded-lg'].join(' '),
  {
    variants: {
      variant: {
        success: 'border-[#BBF7D0] text-[#166534]',
        info: 'border-[#BFDBFE] text-[#1D4ED8]',
        warning: 'border-[#FDE68A] text-[#B45309]',
        error: 'border-[#FECACA] text-[#B91C1C]',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
)

export type ToastProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof toastVariants> & {
    title?: string
    onDismiss?: () => void
  }

export function Toast({ className, variant = 'info', title, children, onDismiss, ...props }: ToastProps) {
  return (
    <div role="status" className={cn(toastVariants({ variant }), className)} {...props}>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="text-small rounded-md px-1 opacity-70 hover:opacity-100"
          aria-label="Dismiss notification">
          ✕
        </button>
      ) : null}
    </div>
  )
}

export { toastVariants }
