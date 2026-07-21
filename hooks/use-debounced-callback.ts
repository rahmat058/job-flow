'use client'

import { useEffect, useMemo, useRef } from 'react'

/** Stable debounced callback that always invokes the latest `fn`. */
export function useDebouncedCallback<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delayMs = 300,
) {
  const fnRef = useRef(fn)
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
    const debounced = (...args: Args) => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        fnRef.current(...args)
      }, delayMs)
    }

    debounced.cancel = () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    return debounced
  }, [delayMs])
}
