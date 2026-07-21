import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createTask, listTasks } from '@/lib/services/tasks.service'

export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const params = new URL(request.url).searchParams
  const data = await listTasks(user.id, {
    q: params.get('q') ?? undefined,
    status: params.get('status') ?? undefined,
  })
  return jsonOk(data)
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })
  return fromServiceResult(await createTask(user.id, body), { created: true })
}
