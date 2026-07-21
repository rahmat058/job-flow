'use client'

import Link from 'next/link'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDisclosure } from '@/hooks/use-disclosure'
import { useIsClient } from '@/hooks/use-is-client'
import { cn } from '@/lib/utils/cn'

export type DropdownMenuProps = {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: 'left' | 'right'
  className?: string
  menuClassName?: string
  label?: string
  /** Controlled open state (lifted / Redux). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

type MenuCoords = { top: number; left: number }

export function DropdownMenu({
  trigger,
  children,
  align = 'right',
  className,
  menuClassName,
  label = 'Open menu',
  open: controlledOpen,
  onOpenChange,
}: DropdownMenuProps) {
  const uncontrolled = useDisclosure(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? Boolean(controlledOpen) : uncontrolled.isOpen

  function setOpen(next: boolean) {
    if (isControlled) onOpenChange?.(next)
    else uncontrolled.setIsOpen(next)
  }

  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const isClient = useIsClient()
  const [coords, setCoords] = useState<MenuCoords>({ top: 0, left: 0 })

  useLayoutEffect(() => {
    if (!open || !rootRef.current) return

    function updatePosition() {
      const triggerEl = rootRef.current
      if (!triggerEl) return
      const rect = triggerEl.getBoundingClientRect()
      const menuWidth = menuRef.current?.offsetWidth || 192
      const left =
        align === 'right'
          ? Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8))
          : Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8))

      setCoords({
        top: rect.bottom + 8,
        left,
      })
    }

    updatePosition()
    // Second pass after paint so measured width is accurate
    requestAnimationFrame(updatePosition)

    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, align])

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const menu = isClient
    ? createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          hidden={!open}
          style={open ? { top: coords.top, left: coords.left } : undefined}
          className={cn(
            'bg-surface shadow-level-3 fixed z-200 min-w-48 overflow-hidden rounded-md border border-neutral-200 py-1',
            !open && 'pointer-events-none',
            menuClassName,
          )}
          onClick={() => setOpen(false)}>
          {children}
        </div>,
        document.body,
      )
    : null

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      <button
        type="button"
        className="inline-flex cursor-pointer items-center"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {menu}
    </div>
  )
}

export function DropdownItem({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        'text-body flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900',
        className,
      )}
      {...props}
    />
  )
}

export function DropdownLink({
  href,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'className'> & {
  className?: string
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className={cn(
        'text-body flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900',
        className,
      )}
      {...props}>
      {children}
    </Link>
  )
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 border-t border-neutral-200" />
}
