import { requireSessionUser } from '@/lib/auth'
import { jsonError } from '@/lib/api/http'

/** Session gate for `/api/*` route handlers (JWT via Auth.js). */
export async function requireApiUser() {
  const user = await requireSessionUser()
  if (!user) {
    return { user: null, error: jsonError('Unauthorized', 401) } as const
  }
  return { user, error: null } as const
}
