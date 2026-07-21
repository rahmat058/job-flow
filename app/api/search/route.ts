import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { globalSearch } from '@/lib/services/search.service'

/** GET /api/search?q= */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const q = new URL(request.url).searchParams.get('q') ?? ''
  const data = await globalSearch(user.id, q)
  return jsonOk(data)
}
