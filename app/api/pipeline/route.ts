import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { getPipelineBoard } from '@/lib/services/applications.service'

/** GET /api/pipeline — Kanban columns + cards for the current user. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  const columns = await getPipelineBoard(user.id)
  return jsonOk(columns)
}
