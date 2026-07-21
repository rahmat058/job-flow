'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils/cn'

export type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: React.ReactNode
  indeterminate?: boolean
}

export function Checkbox({ className, label, id, indeterminate = false, disabled, ...props }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  const control = (
    <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
      <input
        ref={ref}
        id={id}
        type="checkbox"
        disabled={disabled}
        className={cn(
          'peer bg-surface size-4 cursor-pointer appearance-none rounded border border-neutral-300 transition-colors',
          'checked:border-primary-700 checked:bg-primary-700',
          'focus-visible:ring-ring/30 focus-visible:ring-2 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
      <svg
        className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-100"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden>
        {indeterminate ? (
          <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        ) : (
          <path
            d="M2.5 6.2 4.7 8.5 9.5 3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  )

  if (!label) return control

  return (
    <label
      htmlFor={id}
      className={cn(
        'text-body inline-flex items-center gap-2 text-neutral-800',
        disabled && 'cursor-not-allowed opacity-50',
      )}>
      {control}
      <span>{label}</span>
    </label>
  )
}
