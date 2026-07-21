'use client'

import { useEffect, useRef, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useDebounce } from '@/hooks/use-debounce'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  clearApplicationsFilters,
  emptyApplicationsFilters,
  hydrateApplicationsFilters,
  selectApplicationsFilters,
  setApplicationsFilterField,
  type ApplicationsFilterState,
} from '@/store/slices/workspace-ui-slice'

function toQuery(filters: ApplicationsFilterState) {
  const next = new URLSearchParams()
  const entries: [keyof ApplicationsFilterState, string][] = [
    ['q', filters.q.trim()],
    ['stageId', filters.stageId],
    ['priority', filters.priority],
    ['companyId', filters.companyId],
    ['jobSourceId', filters.jobSourceId],
    ['remoteType', filters.remoteType],
    ['employmentType', filters.employmentType],
    ['location', filters.location.trim()],
    ['appliedFrom', filters.appliedFrom],
    ['appliedTo', filters.appliedTo],
    ['salaryMin', filters.salaryMin.trim()],
    ['skill', filters.skill.trim()],
    ['resumeId', filters.resumeId],
  ]
  for (const [key, value] of entries) {
    if (value) next.set(key, value)
  }
  return next.toString()
}

function fromParams(params: URLSearchParams): ApplicationsFilterState {
  const base = emptyApplicationsFilters()
  for (const key of Object.keys(base) as (keyof ApplicationsFilterState)[]) {
    base[key] = params.get(key) ?? ''
  }
  return base
}

function applicationsListHref(filters: ApplicationsFilterState) {
  const next = toQuery(filters)
  return next ? `/applications?${next}` : '/applications'
}

/**
 * List filters must only sync URL while on `/applications`.
 *
 * Important: never rebuild the URL from stale Redux when landing with `?q=` from the
 * hero (that used to wipe `q` and re-apply an old `location`).
 */
export function useApplicationsFilters() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const filters = useAppSelector(selectApplicationsFilters)
  const [pending, startTransition] = useTransition()
  const debouncedQuery = useDebounce(filters.q, 350)
  const onListPage = pathname === '/applications'
  /** Skip one Redux→URL push after hydrating from the URL (hero / back / link). */
  const skipNextQNav = useRef(false)

  useEffect(() => {
    if (!onListPage) return
    skipNextQNav.current = true
    dispatch(hydrateApplicationsFilters(fromParams(params)))
  }, [dispatch, params, onListPage])

  useEffect(() => {
    if (!onListPage) return

    if (skipNextQNav.current) {
      skipNextQNav.current = false
      return
    }

    const urlQ = params.get('q') ?? ''
    if (debouncedQuery.trim() === urlQ.trim()) return

    // Merge only `q` onto the *current URL* filters — never stale Redux location/etc.
    const nextFilters = fromParams(params)
    nextFilters.q = debouncedQuery.trim()
    startTransition(() => {
      router.push(applicationsListHref(nextFilters))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, onListPage])

  function setField(key: keyof ApplicationsFilterState, value: string) {
    dispatch(setApplicationsFilterField({ key, value }))

    if (!onListPage) return
    if (key === 'q' || key === 'location' || key === 'salaryMin' || key === 'skill') return

    const next = applicationsListHref({ ...fromParams(params), [key]: value })
    startTransition(() => {
      router.push(next)
    })
  }

  function submitAll() {
    if (!onListPage) return
    startTransition(() => {
      router.push(applicationsListHref(filters))
    })
  }

  function clearAll() {
    dispatch(clearApplicationsFilters())
    if (!onListPage) return
    startTransition(() => {
      router.push('/applications')
    })
  }

  return {
    filters,
    pending,
    setField,
    submitAll,
    clearAll,
  }
}
