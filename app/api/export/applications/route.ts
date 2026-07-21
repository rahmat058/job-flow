import { requireApiUser } from '@/lib/api/require-api-user'
import { exportApplicationsCsv, exportApplicationsJson } from '@/lib/services/export.service'

/** GET /api/export/applications?format=csv|json */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const format = new URL(request.url).searchParams.get('format') ?? 'csv'

  if (format === 'json') {
    const data = await exportApplicationsJson(user.id)
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="jobflow-applications.json"',
      },
    })
  }

  const csv = await exportApplicationsCsv(user.id)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="jobflow-applications.csv"',
    },
  })
}
