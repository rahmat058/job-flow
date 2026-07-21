'use client'

import { useEffect, useMemo, useRef } from 'react'

/** Stable throttled callback that always invokes the latest `fn`. */
export function useThrottledCallback<Args extends unknown[]>(
  fn: (...args: Args) => void,
  intervalMs = 200,
) {
  const fnRef = useRef(fn)
  const lastRan = useRef(0)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    fnRef.current = fn
  }, [fn])

  useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    }
  }, [])

  return useMemo(() => {
    const throttled = (...args: Args) => {
      const now = Date.now()
      const remaining = intervalMs - (now - lastRan.current)

      if (remaining <= 0) {
        if (timerRef.current != null) {
          window.clearTimeout(timerRef.current)
          timerRef.current = null
        }
        lastRan.current = now
        fnRef.current(...args)
        return
      }

      if (timerRef.current != null) return
      timerRef.current = window.setTimeout(() => {
        lastRan.current = Date.now()
        timerRef.current = null
        fnRef.current(...args)
      }, remaining)
    }

    throttled.cancel = () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    return throttled
  }, [intervalMs])
}
