'use client'

import { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Input, type InputProps } from '@/components/ui/input'

export type PasswordInputProps = Omit<InputProps, 'type'>

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { className, leadingIcon, error, id, disabled, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative w-full">
      <Input
        ref={ref}
        id={id}
        type={visible ? 'text' : 'password'}
        error={error}
        disabled={disabled}
        leadingIcon={leadingIcon}
        className={cn('pr-10', className)}
        {...props}
      />
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
        className={cn(
          'absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 transition-colors',
          'focus-visible:text-primary-700 hover:text-neutral-800 focus-visible:outline-none',
          'disabled:pointer-events-none disabled:opacity-50',
        )}>
        {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  )
})
