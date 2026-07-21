import { jsonError } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { moveApplicationStage } from '@/lib/services/applications.service'

type Params = { params: Promise<{ id: string }> }

/** PATCH /api/applications/:id/stage — body: { toStageId, note? } */
export async function PATCH(request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return jsonError('Invalid JSON body.', 400)

  const result = await moveApplicationStage(user.id, {
    applicationId: id,
    toStageId: (body as { toStageId?: string }).toStageId,
    note: (body as { note?: string }).note,
  })
  return fromServiceResult(result)
}
