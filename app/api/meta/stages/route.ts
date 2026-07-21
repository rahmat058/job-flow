import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import prisma from '@/lib/prisma'
import { createStage } from '@/lib/services/stages.service'

/** GET /api/meta/stages — per-user pipeline stages. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  const stages = await prisma.applicationStage.findMany({
    where: { userId: user.id },
    orderBy: { sortOrder: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      color: true,
      sortOrder: true,
      isTerminal: true,
      isDefault: true,
    },
  })

  return jsonOk(stages)
}

/** POST /api/meta/stages — create a custom pipeline stage. */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body) return jsonError('Invalid JSON body.', 400)
  return fromServiceResult(await createStage(user.id, body))
}
