import {
  APPLICATION_DRAFT_STORAGE_KEY,
  buildApplicationDraftPath,
  buildApplicationsFilterPath,
  clearApplicationDraft,
  draftFromSearchParams,
  guestTrackHref,
  readApplicationDraft,
  safeInternalPath,
  searchApplicationsHref,
  stashApplicationDraft,
  trackRoleHref,
} from '@/lib/marketing/hero-track'

describe('hero track helpers', () => {
  it('builds applications list filter path for hero search', () => {
    expect(buildApplicationsFilterPath('Frontend Engineer', 'Berlin')).toBe(
      '/applications?q=Frontend+Engineer&location=Berlin',
    )
    expect(buildApplicationsFilterPath('frontend', '')).toBe('/applications?q=frontend')
    expect(buildApplicationsFilterPath('', '')).toBe('/applications')
  })

  it('builds draft path with draftTitle/draftLocation (not list filter keys)', () => {
    expect(buildApplicationDraftPath('Frontend Engineer', 'Berlin')).toBe(
      '/applications/new?draftTitle=Frontend+Engineer&draftLocation=Berlin',
    )
  })

  it('builds guest register URL with callbackUrl', () => {
    const draft = '/applications?q=Dev'
    expect(guestTrackHref(draft)).toBe(`/register?callbackUrl=${encodeURIComponent(draft)}`)
  })

  it('hero search href goes to filtered list (not /new)', () => {
    expect(searchApplicationsHref(true, 'Dev', 'Remote')).toBe(
      '/applications?q=Dev&location=Remote',
    )
    expect(searchApplicationsHref(false, 'Dev', 'Remote')).toBe(
      guestTrackHref('/applications?q=Dev&location=Remote'),
    )
  })

  it('track-role href still opens new application draft', () => {
    expect(trackRoleHref(true, 'Dev', 'Remote')).toBe(
      '/applications/new?draftTitle=Dev&draftLocation=Remote',
    )
    expect(trackRoleHref(false, 'Dev', 'Remote')).toBe(
      guestTrackHref('/applications/new?draftTitle=Dev&draftLocation=Remote'),
    )
  })

  it('reads draft params including legacy jobTitle/location', () => {
    expect(draftFromSearchParams({ draftTitle: 'PM', draftLocation: 'NYC' })).toEqual({
      jobTitle: 'PM',
      location: 'NYC',
    })
    expect(draftFromSearchParams({ jobTitle: 'Legacy', location: 'SF' })).toEqual({
      jobTitle: 'Legacy',
      location: 'SF',
    })
  })

  it('rejects open redirects in callbackUrl', () => {
    expect(safeInternalPath('https://evil.com')).toBe('/dashboard')
    expect(safeInternalPath('//evil.com')).toBe('/dashboard')
    expect(safeInternalPath('/applications?q=X')).toBe('/applications?q=X')
  })

  describe('sessionStorage draft stash', () => {
    const store = new Map<string, string>()

    beforeEach(() => {
      store.clear()
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: {
          sessionStorage: {
            getItem: (k: string) => store.get(k) ?? null,
            setItem: (k: string, v: string) => {
              store.set(k, v)
            },
            removeItem: (k: string) => {
              store.delete(k)
            },
          },
        },
      })
    })

    afterEach(() => {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- test cleanup
      delete (globalThis as { window?: unknown }).window
    })

    it('stashes, reads, and clears a draft', () => {
      stashApplicationDraft({ jobTitle: '  PM  ', location: ' NYC ' })
      expect(store.get(APPLICATION_DRAFT_STORAGE_KEY)).toBe(
        JSON.stringify({ jobTitle: 'PM', location: 'NYC' }),
      )
      expect(readApplicationDraft()).toEqual({ jobTitle: 'PM', location: 'NYC' })
      clearApplicationDraft()
      expect(readApplicationDraft()).toBeNull()
    })

    it('clears stash when both fields empty', () => {
      stashApplicationDraft({ jobTitle: 'X', location: '' })
      stashApplicationDraft({ jobTitle: '  ', location: '' })
      expect(readApplicationDraft()).toBeNull()
    })
  })
})
