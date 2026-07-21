import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createCoverLetter, listCoverLetters } from '@/lib/services/cover-letters.service'

/** GET /api/cover-letters?q= */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const q = new URL(request.url).searchParams.get('q') ?? undefined
  return jsonOk(await listCoverLetters(user.id, { q }))
}

/** POST /api/cover-letters */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  return fromServiceResult(await createCoverLetter(user.id, body), { created: true })
}
