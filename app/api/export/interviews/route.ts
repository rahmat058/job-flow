import { requireApiUser } from '@/lib/api/require-api-user'
import { exportInterviewsCsv, exportInterviewsJson } from '@/lib/services/export.service'

/** GET /api/export/interviews?format=csv|json */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const format = new URL(request.url).searchParams.get('format') ?? 'csv'

  if (format === 'json') {
    const data = await exportInterviewsJson(user.id)
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="jobflow-interviews.json"',
      },
    })
  }

  const csv = await exportInterviewsCsv(user.id)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="jobflow-interviews.csv"',
    },
  })
}
