import { requireApiUser } from '@/lib/api/require-api-user'
import { exportCompaniesCsv, exportCompaniesJson } from '@/lib/services/export.service'

/** GET /api/export/companies?format=csv|json */
export async function GET(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const format = new URL(request.url).searchParams.get('format') ?? 'csv'

  if (format === 'json') {
    const data = await exportCompaniesJson(user.id)
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="jobflow-companies.json"',
      },
    })
  }

  const csv = await exportCompaniesCsv(user.id)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="jobflow-companies.csv"',
    },
  })
}
