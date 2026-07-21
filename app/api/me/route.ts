import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'

/** GET /api/me — current session user profile snapshot. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  return jsonOk({
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    role: user.role,
    emailVerified: user.emailVerified,
  })
}
