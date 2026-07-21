import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { deleteInterview, getInterview, updateInterview } from '@/lib/services/interviews.service'

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const { id } = await params
  const interview = await getInterview(user.id, id)
  return interview ? jsonOk(interview) : jsonError('Interview not found.', 404)
}

export async function PATCH(request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return jsonError('Invalid JSON body.', 400)
  return fromServiceResult(await updateInterview(user.id, id, body))
}

export async function DELETE(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const { id } = await params
  return fromServiceResult(await deleteInterview(user.id, id))
}
