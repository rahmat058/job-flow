'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { MapPin, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { searchApplicationsHref } from '@/lib/marketing/hero-track'
import { useAppDispatch } from '@/store/hooks'
import { clearApplicationsFilters } from '@/store/slices/workspace-ui-slice'

/**
 * Hero search → personal applications list with filters:
 * - Signed in → /applications?q=&location=
 * - Guest → /register?callbackUrl= that list URL (after auth)
 */
export function HeroSearch({ signedIn = false }: { signedIn?: boolean }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const [jobTitle, setJobTitle] = useState('')
  const [location, setLocation] = useState('')
  const [pending, setPending] = useState(false)

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    // Drop stale list filters so an old `location` cannot overwrite hero `q`.
    dispatch(clearApplicationsFilters())
    router.push(searchApplicationsHref(signedIn, jobTitle, location))
  }

  return (
    <div className="mt-8 w-full max-w-3xl">
      <form
        onSubmit={onSubmit}
        className="bg-surface shadow-level-3 flex w-full flex-col gap-2 rounded-md border border-neutral-200 p-2 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <Input
            name="jobTitle"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Search roles (e.g. Frontend Engineer)"
            aria-label="Search applications by role"
            leadingIcon={<Search className="size-4" />}
            className="h-11 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="hidden h-8 w-px bg-neutral-200 sm:block" aria-hidden />
        <div className="min-w-0 flex-1">
          <Input
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
            aria-label="Filter by location"
            leadingIcon={<MapPin className="size-4" />}
            className="h-11 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <Button type="submit" size="lg" className="h-11 w-full shrink-0 sm:w-auto" disabled={pending}>
          {pending ? 'Searching…' : 'Search'}
        </Button>
      </form>
      <p className="text-small mt-2.5 text-neutral-500">
        {signedIn
          ? 'Filters your applications table by title/company and location.'
          : 'Sign in to search your tracked applications — not a public job board.'}
      </p>
    </div>
  )
}
