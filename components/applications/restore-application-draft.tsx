'use client'

import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  DRAFT_LOCATION_PARAM,
  DRAFT_TITLE_PARAM,
  clearApplicationDraft,
  draftFromSearchParams,
  readApplicationDraft,
  buildApplicationDraftPath,
} from '@/lib/marketing/hero-track'
import { useAppDispatch } from '@/store/hooks'
import { clearApplicationsFilters } from '@/store/slices/workspace-ui-slice'

/**
 * If the user lands on /applications/new without draft query params (e.g. after auth),
 * restore a guest-stashed draft from sessionStorage into the URL once.
 * Also clears list-filter Redux so a stale `q` cannot redirect away from this page.
 */
export function RestoreApplicationDraft() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useAppDispatch()
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    dispatch(clearApplicationsFilters())

    const fromUrl = draftFromSearchParams({
      draftTitle: searchParams.get(DRAFT_TITLE_PARAM) ?? undefined,
      draftLocation: searchParams.get(DRAFT_LOCATION_PARAM) ?? undefined,
      jobTitle: searchParams.get('jobTitle') ?? undefined,
      location: searchParams.get('location') ?? undefined,
    })
    if (fromUrl.jobTitle || fromUrl.location) {
      clearApplicationDraft()
      return
    }

    const draft = readApplicationDraft()
    if (!draft) return

    clearApplicationDraft()
    router.replace(buildApplicationDraftPath(draft.jobTitle, draft.location))
  }, [dispatch, router, searchParams])

  return null
}
