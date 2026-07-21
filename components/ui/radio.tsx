'use client'

import { createContext, useContext, useId } from 'react'
import { cn } from '@/lib/utils/cn'

type RadioGroupContextValue = {
  name: string
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

export type RadioGroupProps = {
  name?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  disabled?: boolean
  className?: string
  children: React.ReactNode
  'aria-label'?: string
}

export function RadioGroup({
  name,
  value,
  onChange,
  disabled,
  className,
  children,
  'aria-label': ariaLabel,
}: RadioGroupProps) {
  const autoName = useId()
  const groupName = name ?? autoName

  return (
    <RadioGroupContext.Provider value={{ name: groupName, value, onChange, disabled }}>
      <div role="radiogroup" aria-label={ariaLabel} className={cn('flex flex-col gap-2', className)}>
        {children}
      </div>
    </RadioGroupContext.Provider>
  )
}

export type RadioProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
  label?: React.ReactNode
  value: string
  onChange?: (value: string) => void
}

export function Radio({ className, label, id, value, disabled, onChange, ...props }: RadioProps) {
  const group = useContext(RadioGroupContext)
  const autoId = useId()
  const inputId = id ?? autoId
  const isDisabled = disabled ?? group?.disabled
  const checked = group?.value !== undefined ? group.value === value : props.checked

  const control = (
    <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
      <input
        id={inputId}
        type="radio"
        name={group?.name ?? props.name}
        value={value}
        checked={checked}
        disabled={isDisabled}
        onChange={() => {
          group?.onChange?.(value)
          onChange?.(value)
        }}
        className={cn(
          'peer bg-surface size-4 cursor-pointer appearance-none rounded-full border border-neutral-300 transition-colors',
          'checked:border-primary-700',
          'focus-visible:ring-ring/30 focus-visible:ring-2 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
      <span className="bg-primary-700 pointer-events-none absolute size-2 rounded-full opacity-0 peer-checked:opacity-100" />
    </span>
  )

  if (!label) return control

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'text-body inline-flex items-center gap-2 text-neutral-800',
        isDisabled && 'cursor-not-allowed opacity-50',
      )}>
      {control}
      <span>{label}</span>
    </label>
  )
}
