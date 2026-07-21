import { requireApiUser } from '@/lib/api/require-api-user'
import { exportContactsCsv, exportContactsJson } from '@/lib/services/export.service'

/** GET /api/export/contacts?format=csv|json */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const format = new URL(request.url).searchParams.get('format') ?? 'csv'

  if (format === 'json') {
    const data = await exportContactsJson(user.id)
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="jobflow-contacts.json"',
      },
    })
  }

  const csv = await exportContactsCsv(user.id)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="jobflow-contacts.csv"',
    },
  })
}
