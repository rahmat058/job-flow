import { cn } from '@/lib/utils/cn'

export function DashboardStatCard({
  label,
  value,
  icon,
  className,
}: {
  label: string
  value: string | number
  icon: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-md border border-neutral-200 bg-surface p-4 shadow-level-1',
        className,
      )}>
      <div>
        <p className="text-small text-neutral-500">{label}</p>
        <p className="mt-1 text-display font-bold tracking-tight text-coral-600">{value}</p>
      </div>
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-coral-100 text-coral-600">
        {icon}
      </span>
    </div>
  )
}
