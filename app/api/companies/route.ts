import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createCompany, listCompanies } from '@/lib/services/companies.service'

/** GET /api/companies?q= */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const q = new URL(request.url).searchParams.get('q') ?? undefined
  const data = await listCompanies(user.id, { q })
  return jsonOk(data)
}

/** POST /api/companies */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  const result = await createCompany(user.id, body)
  return fromServiceResult(result, { created: true })
}
