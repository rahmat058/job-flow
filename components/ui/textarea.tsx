import { cn } from '@/lib/utils/cn'

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: boolean
}

export function Textarea({ className, error, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'min-h-24 w-full rounded-md border bg-surface px-3 py-2 text-body text-neutral-900 shadow-level-1 transition-colors',
        'placeholder:text-neutral-400',
        'focus-visible:border-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
        'disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400',
        error ? 'border-error' : 'border-neutral-200',
        className,
      )}
      {...props}
    />
  )
}
