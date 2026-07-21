import { jsonCreated, jsonError, jsonOk } from '@/lib/api/http'
import type { ServiceResult } from '@/lib/services/result'

/** Map a domain ServiceResult to a NextResponse. */
export function fromServiceResult<T>(result: ServiceResult<T>, options?: { created?: boolean }) {
  if (!result.ok) return jsonError(result.error, result.status)
  if (options?.created) return jsonCreated(result.data, result.message)
  return jsonOk(result.data, { message: result.message })
}
