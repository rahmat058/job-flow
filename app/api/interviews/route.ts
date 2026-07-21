import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createInterview, listInterviews } from '@/lib/services/interviews.service'

export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error
  return jsonOk(await listInterviews(user.id))
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })
  return fromServiceResult(await createInterview(user.id, body), { created: true })
}
