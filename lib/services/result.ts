export type ServiceResult<T = undefined> =
  { ok: true; data: T; message?: string } | { ok: false; error: string; status: number }

export function ok<T>(data: T, message?: string): ServiceResult<T> {
  return message ? { ok: true, data, message } : { ok: true, data }
}

export function fail(error: string, status = 400): ServiceResult<never> {
  return { ok: false, error, status }
}
