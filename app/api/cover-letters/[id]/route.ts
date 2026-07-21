import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import {
  deleteCoverLetter,
  getCoverLetter,
  updateCoverLetter,
} from '@/lib/services/cover-letters.service'

type Ctx = { params: Promise<{ id: string }> }

/** GET /api/cover-letters/:id */
export async function GET(_request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  const letter = await getCoverLetter(user.id, id)
  if (!letter) return fromServiceResult({ ok: false, error: 'Cover letter not found.', status: 404 })
  return jsonOk(letter)
}

/** PATCH /api/cover-letters/:id */
export async function PATCH(request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  return fromServiceResult(await updateCoverLetter(user.id, id, body))
}

/** DELETE /api/cover-letters/:id */
export async function DELETE(_request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  return fromServiceResult(await deleteCoverLetter(user.id, id))
}
