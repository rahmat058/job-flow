import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

const WINDOW_MS = 60_000
const LIMITS = {
  auth: 30,
  mutating: 60,
  read: 120,
} as const

type Bucket = keyof typeof LIMITS

const hits = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: NextRequest) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  )
}

function resolveBucket(pathname: string, method: string): Bucket {
  if (pathname.startsWith('/api/auth/')) return 'auth'
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') return 'mutating'
  return 'read'
}

function checkRateLimit(key: string, bucket: Bucket) {
  const now = Date.now()
  const limit = LIMITS[bucket]
  const existing = hits.get(key)

  if (!existing || existing.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true as const }
  }

  existing.count += 1
  if (existing.count > limit) {
    return {
      allowed: false as const,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  return { allowed: true as const }
}

function isOriginAllowed(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin) return true

  const allowed = [
    process.env.AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    'http://localhost:3000',
  ].filter(Boolean) as string[]

  return allowed.some((base) => origin === base || origin.startsWith(base))
}

function hasSuspiciousRequestContent(pathname: string, search: string) {
  const haystack = `${pathname}${search}`.toLowerCase()
  return (
    haystack.includes('..') ||
    haystack.includes('<script') ||
    haystack.includes('%3cscript') ||
    haystack.includes('union select')
  )
}

function apiJson(body: object, init?: ResponseInit) {
  const response = NextResponse.json(body, init)
  applySecurityHeaders(response)
  return response
}

export function applySecurityHeaders(response: NextResponse) {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
}

export function applyPrivateCacheHeaders(response: NextResponse) {
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

/**
 * Edge/proxy guard — rate limit, origin check (CSRF), suspicious URL patterns.
 * Returns a response to short-circuit, or null to continue to the route handler.
 */
export function applyApiGuard(request: NextRequest): NextResponse | null {
  if (process.env.API_GUARDS_DISABLED === '1') return null

  const pathname = request.nextUrl.pathname
  if (!pathname.startsWith('/api/')) return null
  if (pathname === '/api/auth/session' || pathname === '/api/auth/csrf') return null

  if (hasSuspiciousRequestContent(pathname, request.nextUrl.search)) {
    return apiJson({ error: 'Invalid request' }, { status: 400 })
  }

  const method = request.method.toUpperCase()
  const bucket = resolveBucket(pathname, method)
  const rateKey = `${getClientIp(request)}:${pathname}:${method}:${bucket}`
  const rate = checkRateLimit(rateKey, bucket)

  if (!rate.allowed) {
    const response = apiJson({ error: 'Too many requests. Please try again later.' }, { status: 429 })
    if (rate.retryAfterSec) response.headers.set('Retry-After', String(rate.retryAfterSec))
    return response
  }

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && !isOriginAllowed(request)) {
    return apiJson({ error: 'Forbidden' }, { status: 403 })
  }

  return null
}

export function nextApiResponse(): NextResponse {
  const response = NextResponse.next()
  applySecurityHeaders(response)
  applyPrivateCacheHeaders(response)
  return response
}
