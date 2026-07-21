/** Shared helpers for homepage hero → track application flow (personal draft, not a job board). */

export const APPLICATION_DRAFT_STORAGE_KEY = 'jobflow:application-draft'

/** Query keys for /applications/new — must NOT collide with list filters (`q`, `location`, …). */
export const DRAFT_TITLE_PARAM = 'draftTitle'
export const DRAFT_LOCATION_PARAM = 'draftLocation'

export type ApplicationDraft = {
  jobTitle: string
  location: string
}

/** Only allow same-origin relative paths (block open redirects). */
export function safeInternalPath(path: string | null | undefined, fallback = '/dashboard') {
  if (!path) return fallback
  const trimmed = path.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback
  return trimmed
}

export function buildApplicationDraftPath(jobTitle: string, location: string) {
  const params = new URLSearchParams()
  const title = jobTitle.trim()
  const loc = location.trim()
  if (title) params.set(DRAFT_TITLE_PARAM, title)
  if (loc) params.set(DRAFT_LOCATION_PARAM, loc)
  const qs = params.toString()
  return qs ? `/applications/new?${qs}` : '/applications/new'
}

/** List filter path for hero search → `/applications?q=&location=`. */
export function buildApplicationsFilterPath(query: string, location: string) {
  const params = new URLSearchParams()
  const q = query.trim()
  const loc = location.trim()
  if (q) params.set('q', q)
  if (loc) params.set('location', loc)
  const qs = params.toString()
  return qs ? `/applications?${qs}` : '/applications'
}

/** Guest path: register, then return to draft after verify + sign-in. */
export function guestTrackHref(draftPath: string) {
  const params = new URLSearchParams()
  params.set('callbackUrl', draftPath)
  return `/register?${params.toString()}`
}

/** Hero search: signed-in → filtered list; guest → register then list with same filters. */
export function searchApplicationsHref(signedIn: boolean, query: string, location: string) {
  const listPath = buildApplicationsFilterPath(query, location)
  return signedIn ? listPath : guestTrackHref(listPath)
}

/** Sample “Track this role” cards: open a new application draft (not list search). */
export function trackRoleHref(signedIn: boolean, jobTitle: string, location: string) {
  const draftPath = buildApplicationDraftPath(jobTitle, location)
  return signedIn ? draftPath : guestTrackHref(draftPath)
}

/** Backup when callbackUrl is dropped — survives register → verify → login in the same browser. */
export function stashApplicationDraft(draft: ApplicationDraft) {
  if (typeof window === 'undefined') return
  const jobTitle = draft.jobTitle.trim()
  const location = draft.location.trim()
  if (!jobTitle && !location) {
    clearApplicationDraft()
    return
  }
  try {
    window.sessionStorage.setItem(
      APPLICATION_DRAFT_STORAGE_KEY,
      JSON.stringify({ jobTitle, location } satisfies ApplicationDraft),
    )
  } catch {
    // Private mode / quota — callbackUrl alone still works
  }
}

export function readApplicationDraft(): ApplicationDraft | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(APPLICATION_DRAFT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ApplicationDraft>
    const jobTitle = typeof parsed.jobTitle === 'string' ? parsed.jobTitle.trim() : ''
    const location = typeof parsed.location === 'string' ? parsed.location.trim() : ''
    if (!jobTitle && !location) return null
    return { jobTitle, location }
  } catch {
    return null
  }
}

export function clearApplicationDraft() {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(APPLICATION_DRAFT_STORAGE_KEY)
  } catch {
    // ignore
  }
}

/** Read draft fields from /applications/new search params (supports legacy jobTitle/location). */
export function draftFromSearchParams(params: {
  draftTitle?: string
  draftLocation?: string
  jobTitle?: string
  location?: string
}): ApplicationDraft {
  return {
    jobTitle: (params.draftTitle ?? params.jobTitle ?? '').trim(),
    location: (params.draftLocation ?? params.location ?? '').trim(),
  }
}
