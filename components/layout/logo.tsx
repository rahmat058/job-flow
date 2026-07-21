'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils/cn'

/** Brand mark — rounded tile + wordmark, tuned for header / footer / dashboard. */
export function Logo({
  className,
  href = '/',
  size = 'md',
}: {
  className?: string
  href?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const mark =
    size === 'sm' ? 'size-8 text-[11px]' : size === 'lg' ? 'size-11 text-body-lg' : 'size-9 text-small'
  const word = size === 'sm' ? 'text-body-lg' : size === 'lg' ? 'text-h2' : 'text-h3'

  return (
    <Link
      href={href}
      className={cn(
        'group inline-flex items-center gap-2.5 font-bold tracking-tight text-neutral-900',
        word,
        className,
      )}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center rounded-xl bg-primary-700 font-bold text-white shadow-level-1 ring-2 ring-primary-100 transition-transform duration-200 group-hover:scale-105 group-hover:shadow-level-2',
          mark,
        )}
        aria-hidden>
        <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
        <span className="relative tracking-tight">JF</span>
      </span>
      <span className="flex flex-col leading-none">
        <span>
          Job<span className="text-primary-700">Flow</span>
        </span>
        {size === 'lg' ? (
          <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-neutral-400 uppercase">
            Job tracking
          </span>
        ) : null}
      </span>
    </Link>
  )
}
