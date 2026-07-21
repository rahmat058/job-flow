import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

/** Centered status layout for 404 / error pages — brand-first, calm SaaS tone. */
export function StatusScreen({
  code,
  title,
  description,
  icon,
  actions,
  footer,
  className,
}: {
  code?: string
  title: string
  description: string
  icon: ReactNode
  actions: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative flex min-h-[70vh] flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16',
        className,
      )}>
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--primary-100)_0%,transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-coral-100/40 blur-3xl"
        aria-hidden
      />

      <div className="relative w-full max-w-lg text-center">
        <div className="mx-auto mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-primary-700 text-white shadow-level-2 ring-4 ring-primary-100">
          {icon}
        </div>

        {code ? (
          <p className="text-xsmall font-semibold tracking-[0.2em] text-primary-700 uppercase">{code}</p>
        ) : null}

        <h1 className="mt-2 text-h1 font-bold tracking-tight text-neutral-900 sm:text-display">
          {title}
        </h1>
        <p className="text-body-lg mx-auto mt-3 max-w-md text-neutral-600">{description}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>

        {footer ? <div className="mt-8">{footer}</div> : null}
      </div>
    </div>
  )
}
