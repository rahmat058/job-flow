'use client'

import { useEffect, useRef, useState } from 'react'

/** Throttle a changing value (scroll position, resize, rapid UI updates). */
export function useThrottle<T>(value: T, intervalMs = 200): T {
  const [throttled, setThrottled] = useState(value)
  const lastRan = useRef(Date.now())

  useEffect(() => {
    const remaining = intervalMs - (Date.now() - lastRan.current)
    if (remaining <= 0) {
      lastRan.current = Date.now()
      setThrottled(value)
      return
    }

    const timer = window.setTimeout(() => {
      lastRan.current = Date.now()
      setThrottled(value)
    }, remaining)

    return () => window.clearTimeout(timer)
  }, [value, intervalMs])

  return throttled
}
