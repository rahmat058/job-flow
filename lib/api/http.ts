import { NextResponse } from 'next/server'
import { applyPrivateCacheHeaders, applySecurityHeaders } from '@/lib/api/guard'

export type ApiErrorBody = {
  ok: false
  error: string
}

export type ApiSuccessBody<T> = {
  ok: true
  data: T
  message?: string
}

export function jsonOk<T>(data: T, init?: ResponseInit & { message?: string }) {
  const { message, ...responseInit } = init ?? {}
  const body: ApiSuccessBody<T> = message ? { ok: true, data, message } : { ok: true, data }
  const response = NextResponse.json(body, { status: 200, ...responseInit })
  applySecurityHeaders(response)
  applyPrivateCacheHeaders(response)
  return response
}

export function jsonCreated<T>(data: T, message?: string) {
  const body: ApiSuccessBody<T> = message ? { ok: true, data, message } : { ok: true, data }
  const response = NextResponse.json(body, { status: 201 })
  applySecurityHeaders(response)
  applyPrivateCacheHeaders(response)
  return response
}

export function jsonError(error: string, status = 400) {
  const body: ApiErrorBody = { ok: false, error }
  const response = NextResponse.json(body, { status })
  applySecurityHeaders(response)
  applyPrivateCacheHeaders(response)
  return response
}
