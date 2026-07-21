import { forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  leadingIcon?: React.ReactNode
  error?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, leadingIcon, error, id, ...props },
  ref,
) {
  const input = (
    <input
      ref={ref}
      id={id}
      className={cn(
        'h-9 w-full rounded-md border bg-surface px-3 text-body text-neutral-900 shadow-level-1 transition-colors',
        'placeholder:text-neutral-400',
        'focus-visible:border-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
        'disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400',
        error ? 'border-error' : 'border-neutral-200',
        leadingIcon && 'pl-9',
        className,
      )}
      {...props}
    />
  )

  if (!leadingIcon) return input

  return (
    <div className="relative w-full">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500">
        {leadingIcon}
      </span>
      {input}
    </div>
  )
})
