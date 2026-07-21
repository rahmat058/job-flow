import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createContact, listContacts } from '@/lib/services/contacts.service'

/** GET /api/contacts?q= */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const q = new URL(request.url).searchParams.get('q') ?? undefined
  return jsonOk(await listContacts(user.id, { q }))
}

/** POST /api/contacts */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  return fromServiceResult(await createContact(user.id, body), { created: true })
}
