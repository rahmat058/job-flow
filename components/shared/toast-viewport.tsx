'use client'

import { cn } from '@/lib/utils/cn'
import { Toast } from '@/components/ui/toast'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { dismissToast, type ToastItem } from '@/store/slices/ui-slice'

/** How long the front (newest) toast stays before peeling off. */
const VISIBLE_MS = 2200
/** Exit animation for the front toast. */
const EXIT_MS = 2000
/** Max notifications kept in the pile (visual layers). */
const MAX_STACK = 5
/** How many back cards remain visibly peaking. */
const MAX_PEEK = 4

type Phase = 'enter' | 'shown' | 'exit'

function stackTransform(depth: number, phase: Phase) {
  if (phase === 'enter') {
    return 'translateY(18px) scale(0.96)'
  }
  if (phase === 'exit') {
    return 'translateY(24px) scale(0.94)'
  }
  // depth 0 = front (newest). Higher depth sits further back/up, slightly smaller.
  const y = -depth * 10
  const scale = Math.max(0.88, 1 - depth * 0.045)
  return `translateY(${y}px) scale(${scale})`
}

/**
 * One card in the pile. Only the front card (newest) auto-dismisses — LIFO.
 * When it leaves, cards behind animate forward into place.
 */
function StackedToast({
  toast,
  depth,
  isFront,
  onFinished,
}: {
  toast: ToastItem
  depth: number
  isFront: boolean
  onFinished: (id: string) => void
}) {
  const [phase, setPhase] = useState<Phase>(isFront ? 'enter' : 'shown')
  const finished = useRef(false)
  const wasFront = useRef(isFront)

  function finish() {
    if (finished.current) return
    finished.current = true
    onFinished(toast.id)
  }

  function requestExit() {
    if (!isFront) return
    setPhase((prev) => (prev === 'exit' ? prev : 'exit'))
  }

  // New front toast fades/slides in.
  useLayoutEffect(() => {
    if (!isFront || phase !== 'enter') return
    const frame = requestAnimationFrame(() => setPhase('shown'))
    return () => cancelAnimationFrame(frame)
  }, [isFront, phase])

  // When a back card becomes front (after the previous peeled off), reset hold timer.
  useEffect(() => {
    if (isFront && !wasFront.current) {
      setPhase('shown')
    }
    wasFront.current = isFront
  }, [isFront])

  // Only the newest (front) toast leaves first.
  useEffect(() => {
    if (!isFront || phase !== 'shown') return
    const timer = window.setTimeout(() => setPhase('exit'), VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [isFront, phase])

  useEffect(() => {
    if (phase !== 'exit') return
    const timer = window.setTimeout(finish, EXIT_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const hiddenPeek = depth > MAX_PEEK
  const opacity = phase === 'enter' || phase === 'exit' ? 0 : hiddenPeek ? 0 : Math.max(0.55, 1 - depth * 0.12)

  return (
    <div
      className={cn(
        'absolute inset-x-0 bottom-0 origin-bottom transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        isFront ? 'pointer-events-auto' : 'pointer-events-none',
      )}
      style={{
        zIndex: 40 - depth,
        transform: stackTransform(depth, isFront ? phase : 'shown'),
        opacity,
      }}>
      <Toast
        variant={toast.variant}
        title={toast.title}
        onDismiss={isFront ? requestExit : undefined}
        className={cn(!isFront && 'shadow-level-1')}>
        {toast.message}
      </Toast>
    </div>
  )
}

export function ToastViewport() {
  const storeToasts = useAppSelector((s) => s.ui.toasts)
  const dispatch = useAppDispatch()

  // Oldest → newest. Newest is front of the pile and exits first (LIFO).
  const stack = storeToasts.slice(-MAX_STACK)

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 h-36 w-full max-w-sm overflow-visible"
      aria-live="polite"
      aria-relevant="additions text">
      {stack.map((toast, index) => {
        const depth = stack.length - 1 - index
        return (
          <StackedToast
            key={toast.id}
            toast={toast}
            depth={depth}
            isFront={depth === 0}
            onFinished={(id) => dispatch(dismissToast(id))}
          />
        )
      })}
    </div>
  )
}
