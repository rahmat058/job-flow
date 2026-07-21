'use client'

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils/cn'

const ArmSubmitContext = createContext<() => void>(() => {})

/** Call from the Save / Create button so only intentional clicks can submit. */
export function useArmFormSubmit() {
  return useContext(ArmSubmitContext)
}

/**
 * Blocks autofill extensions (and Enter-in-input) from submitting forms.
 * Submit only proceeds after the primary action button arms the form.
 */
export function GuardedForm({
  onSubmit,
  children,
  className,
}: {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>
  children: ReactNode
  className?: string
}) {
  const armedRef = useRef(false)

  const armSubmit = useCallback(() => {
    armedRef.current = true
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!armedRef.current) return
    armedRef.current = false
    void onSubmit(event)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter') return
    const target = event.target as HTMLElement
    if (target.tagName === 'TEXTAREA') return
    // Never auto-submit from inputs / selects — primary button only.
    event.preventDefault()
  }

  return (
    <ArmSubmitContext.Provider value={armSubmit}>
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className={cn(className)} noValidate>
        {children}
      </form>
    </ArmSubmitContext.Provider>
  )
}
