import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import prisma from '@/lib/prisma'

/** GET /api/meta/sources — per-user job sources. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  const sources = await prisma.jobSource.findMany({
    where: { userId: user.id },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      isSystem: true,
    },
  })

  return jsonOk(sources)
}
