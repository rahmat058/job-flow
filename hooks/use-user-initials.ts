'use client'

import { useMemo } from 'react'

export function useUserInitials(name: string, fallback = 'JF') {
  return useMemo(() => {
    const initials = name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    return initials || fallback
  }, [name, fallback])
}
