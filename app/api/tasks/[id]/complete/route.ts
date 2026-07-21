import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { completeTask } from '@/lib/services/tasks.service'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(_request: Request, { params }: Params) {
  const { user, error } = await requireApiUser()
  if (error) return error
  const { id } = await params
  return fromServiceResult(await completeTask(user.id, id))
}
