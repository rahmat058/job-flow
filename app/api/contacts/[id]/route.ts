import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { deleteContact, getContact, updateContact } from '@/lib/services/contacts.service'

type Params = { params: Promise<{ id: string }> }

/** GET /api/contacts/:id */
export async function GET(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const contact = await getContact(user.id, id)
  if (!contact) return jsonError('Contact not found.', 404)
  return jsonOk(contact)
}

/** PATCH /api/contacts/:id */
export async function PATCH(request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return jsonError('Invalid JSON body.', 400)
  return fromServiceResult(await updateContact(user.id, id, body))
}

/** DELETE /api/contacts/:id */
export async function DELETE(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await params
  return fromServiceResult(await deleteContact(user.id, id))
}
