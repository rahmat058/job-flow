import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import {
  deleteApplication,
  getApplication,
  updateApplication,
} from '@/lib/services/applications.service'

type Params = { params: Promise<{ id: string }> }

/** GET /api/applications/:id */
export async function GET(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const application = await getApplication(user.id, id)
  if (!application) return jsonError('Application not found.', 404)
  return jsonOk(application)
}

/** PATCH /api/applications/:id */
export async function PATCH(request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return jsonError('Invalid JSON body.', 400)

  const result = await updateApplication(user.id, id, body)
  return fromServiceResult(result)
}

/** DELETE /api/applications/:id */
export async function DELETE(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const result = await deleteApplication(user.id, id)
  return fromServiceResult(result)
}
