'use client'

import { useDebounce } from '@/hooks/use-debounce'
import { useCallback, useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { clearHeaderSearch, selectHeaderSearch, setHeaderSearch } from '@/store/slices/workspace-ui-slice'

/** Header search drafts in Redux; debounced navigation to global `/search`. */
export function useHeaderSearch() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const value = useAppSelector(selectHeaderSearch)
  const debounced = useDebounce(value, 400)
  /** Skip one Redux→URL push after hydrating from the URL. */
  const skipNextNav = useRef(false)
  /** Last URL `q` we applied into Redux (avoids fighting while typing). */
  const lastHydratedQ = useRef<string | null>(null)
  /** Only push `/search` when the debounced query itself changes — not on route changes. */
  const prevDebounced = useRef(debounced)

  // URL → Redux only when the URL query actually changes (browser back, saved link, etc.)
  useEffect(() => {
    if (pathname !== '/search' && pathname !== '/applications') return
    const q = params.get('q') ?? ''
    if (lastHydratedQ.current === q) return
    lastHydratedQ.current = q
    skipNextNav.current = true
    dispatch(setHeaderSearch(q))
  }, [dispatch, params, pathname])

  // Redux → URL only when the typed query changes (not when opening a result detail).
  useEffect(() => {
    if (prevDebounced.current === debounced) return
    prevDebounced.current = debounced

    if (skipNextNav.current) {
      skipNextNav.current = false
      return
    }

    const q = debounced.trim()
    const current = params.get('q') ?? ''

    if (q.length < 2) {
      if ((pathname === '/search' || pathname === '/applications') && current) {
        lastHydratedQ.current = ''
        router.push(pathname === '/applications' ? '/applications' : '/search')
      }
      return
    }

    if (pathname === '/search' && current === q) return
    lastHydratedQ.current = q
    router.push(`/search?q=${encodeURIComponent(q)}`)
    // Intentionally only depends on debounced — pathname/params are read for decisions
    // but must not re-trigger when clicking through to a detail page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, router])

  const setValue = useCallback(
    (next: string) => {
      dispatch(setHeaderSearch(next))
    },
    [dispatch],
  )

  const clear = useCallback(() => {
    skipNextNav.current = false
    lastHydratedQ.current = ''
    prevDebounced.current = ''
    dispatch(clearHeaderSearch())
    if (pathname === '/search' || pathname === '/applications') {
      router.push(pathname === '/applications' ? '/applications' : '/search')
    }
  }, [dispatch, pathname, router])

  const onSubmit = useCallback(() => {
    const q = value.trim()
    if (q.length < 2) return
    lastHydratedQ.current = q
    prevDebounced.current = q
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }, [router, value])

  return {
    value,
    setValue,
    clear,
    onSubmit,
  }
}
