import { cn } from '@/lib/utils/cn'

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  error?: boolean
}

export function Select({ className, error, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        'bg-surface text-body shadow-level-1 h-9 w-full rounded-md border px-3 text-neutral-900 transition-colors',
        'focus-visible:border-primary-700 focus-visible:ring-ring/30 focus-visible:ring-2 focus-visible:outline-none',
        'disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400',
        error ? 'border-error' : 'border-neutral-200',
        className,
      )}
      {...props}>
      {children}
    </select>
  )
}
