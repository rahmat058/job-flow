import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { createApplication, listApplications } from '@/lib/services/applications.service'

/** GET /api/applications?q=&stageId=&priority=&page=&pageSize=&sort=&sortDir= */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { searchParams } = new URL(request.url)
  const priorityRaw = searchParams.get('priority')
  const priority =
    priorityRaw === 'LOW' || priorityRaw === 'MEDIUM' || priorityRaw === 'HIGH' || priorityRaw === 'URGENT'
      ? priorityRaw
      : undefined

  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? 10) || 10))
  const sort = searchParams.get('sort') ?? undefined
  const sortDir = searchParams.get('sortDir') === 'asc' ? 'asc' : 'desc'

  const data = await listApplications(user.id, {
    q: searchParams.get('q') ?? undefined,
    stageId: searchParams.get('stageId') ?? undefined,
    priority,
    skip: (page - 1) * pageSize,
    take: pageSize,
    sort,
    sortDir,
  })
  return jsonOk({ ...data, page, pageSize })
}

/** POST /api/applications */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  const result = await createApplication(user.id, body)
  return fromServiceResult(result, { created: true })
}
