import Link from 'next/link'
import { cn } from '@/lib/utils/cn'

export type NavItemProps = {
  href: string
  label: string
  icon?: React.ReactNode
  active?: boolean
  disabled?: boolean
  className?: string
}

export function NavItem({ href, label, icon, active, disabled, className }: NavItemProps) {
  const classes = cn(
    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-body font-medium transition-colors',
    active
      ? 'bg-primary-700 text-white shadow-level-1'
      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
    disabled && 'pointer-events-none opacity-40',
    className,
  )

  if (disabled) {
    return (
      <span className={classes} aria-disabled="true">
        {icon ? <span className="size-4 shrink-0 [&_svg]:size-4">{icon}</span> : null}
        {label}
      </span>
    )
  }

  return (
    <Link href={href} className={classes} aria-current={active ? 'page' : undefined}>
      {icon ? <span className="size-4 shrink-0 [&_svg]:size-4">{icon}</span> : null}
      {label}
    </Link>
  )
}

export type SidebarProps = {
  children: React.ReactNode
  className?: string
  brand?: React.ReactNode
  footer?: React.ReactNode
}

export function Sidebar({ children, className, brand, footer }: SidebarProps) {
  return (
    <aside className={cn('bg-sidebar flex h-full w-[240px] shrink-0 flex-col border-r border-neutral-200', className)}>
      {brand ? <div className="px-5 pt-5 pb-3">{brand}</div> : null}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2">{children}</nav>
      {footer ? <div className="p-3 pt-2">{footer}</div> : null}
    </aside>
  )
}
