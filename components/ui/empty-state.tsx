import { cn } from '@/lib/utils/cn'
import { Button } from '@/components/ui/button'

export type EmptyStateProps = {
  title: string
  description?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({ title, description, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'bg-surface flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 px-6 py-12 text-center',
        className,
      )}>
      <h3 className="text-h3 font-semibold text-neutral-900">{title}</h3>
      {description ? <p className="text-body mt-2 max-w-sm text-neutral-500">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
