import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { deleteResume, getResume, updateResume } from '@/lib/services/resumes.service'

type Ctx = { params: Promise<{ id: string }> }

/** GET /api/resumes/:id */
export async function GET(_request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  const resume = await getResume(user.id, id)
  if (!resume) return fromServiceResult({ ok: false, error: 'Resume not found.', status: 404 })
  return jsonOk(resume)
}

/** PATCH /api/resumes/:id */
export async function PATCH(request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  const body = await request.json().catch(() => null)
  if (!body) return fromServiceResult({ ok: false, error: 'Invalid JSON body.', status: 400 })

  return fromServiceResult(await updateResume(user.id, id, body))
}

/** DELETE /api/resumes/:id */
export async function DELETE(_request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const { id } = await ctx.params
  return fromServiceResult(await deleteResume(user.id, id))
}
