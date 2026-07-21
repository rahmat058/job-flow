/**
 * Next.js 16 proxy (replaces middleware.ts).
 *
 * 1. API security — rate limits, origin checks (`lib/api/guard`)
 * 2. Auth gates — workspace routes require a signed-in user
 * 3. Auth pages — signed-in users are redirected to the dashboard
 *
 * Public marketing pages skip the NextAuth wrapper so they can cache without Set-Cookie.
 */
import NextAuth from 'next-auth'
import { authConfig } from '@/lib/auth.config'
import { applyApiGuard, nextApiResponse } from '@/lib/api/guard'
import { safeInternalPath } from '@/lib/marketing/hero-track'
import { NextResponse, type NextFetchEvent, type NextProxy, type NextRequest } from 'next/server'

const { auth } = NextAuth(authConfig)

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/applications',
  '/companies',
  '/contacts',
  '/interviews',
  '/tasks',
  '/analytics',
  '/settings',
  '/pipeline',
  '/resumes',
  '/cover-letters',
  '/calendar',
  '/notifications',
  '/goals',
  '/import',
  '/export',
  '/skills',
  '/search',
] as const

/** Auth pages that logged-in users should not revisit. */
const AUTH_ONLY_PREFIXES = ['/login', '/register', '/forgot-password', '/reset-password'] as const

function matchesPrefix(pathname: string, prefixes: readonly string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

function isProtectedPath(pathname: string) {
  return matchesPrefix(pathname, PROTECTED_PREFIXES)
}

function isAuthOnlyPath(pathname: string) {
  return matchesPrefix(pathname, AUTH_ONLY_PREFIXES)
}

function handleApiRequest(req: NextRequest) {
  if (!req.nextUrl.pathname.startsWith('/api/')) return null

  const blocked = applyApiGuard(req)
  if (blocked) return blocked

  return nextApiResponse()
}

const handleAuthedPages = auth((req) => {
  const pathname = req.nextUrl.pathname
  const isLoggedIn = Boolean(req.auth?.user)

  if (isProtectedPath(pathname) && !isLoggedIn) {
    const login = new URL('/login', req.nextUrl.origin)
    const returnTo = `${pathname}${req.nextUrl.search}`
    login.searchParams.set('callbackUrl', returnTo)
    return NextResponse.redirect(login)
  }

  if (isAuthOnlyPath(pathname) && isLoggedIn) {
    const callback = req.nextUrl.searchParams.get('callbackUrl')
    const dest = safeInternalPath(callback, '/dashboard')
    return NextResponse.redirect(new URL(dest, req.nextUrl.origin))
  }

  return NextResponse.next()
}) as unknown as NextProxy

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const pathname = req.nextUrl.pathname

  const apiResponse = handleApiRequest(req)
  if (apiResponse) return apiResponse

  // Auth-aware routes need the NextAuth wrapper (protected + auth-only).
  if (isProtectedPath(pathname) || isAuthOnlyPath(pathname)) {
    return handleAuthedPages(req, event)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/((?!_next|_vercel|.*\\..*).*)'],
}
