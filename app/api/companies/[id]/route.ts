import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { deleteCompany, getCompany, updateCompany } from '@/lib/services/companies.service'

type Params = { params: Promise<{ id: string }> }

/** GET /api/companies/:id */
export async function GET(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const company = await getCompany(user.id, id)
  if (!company) return jsonError('Company not found.', 404)
  return jsonOk(company)
}

/** PATCH /api/companies/:id */
export async function PATCH(request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return jsonError('Invalid JSON body.', 400)

  const result = await updateCompany(user.id, id, body)
  return fromServiceResult(result)
}

/** DELETE /api/companies/:id */
export async function DELETE(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const result = await deleteCompany(user.id, id)
  return fromServiceResult(result)
}
