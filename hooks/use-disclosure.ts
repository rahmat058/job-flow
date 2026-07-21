'use client'

import { useCallback, useState } from 'react'

/** Lifted open/close state for modals, menus, and confirm dialogs. */
export function useDisclosure(initial = false) {
  const [isOpen, setIsOpen] = useState(initial)

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((value) => !value), [])

  return { isOpen, open, close, toggle, setIsOpen }
}
