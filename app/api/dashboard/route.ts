import { jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { getDashboardSnapshot } from '@/lib/services/dashboard.service'

/** GET /api/dashboard — KPIs, rates, chart series, recent tables. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  const snapshot = await getDashboardSnapshot(user.id)
  return jsonOk(snapshot)
}
