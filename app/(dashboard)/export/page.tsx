import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Export · JobFlow' }

const EXPORTS = [
  {
    title: 'Applications',
    description: 'Titles, companies, stages, locations, salary, and dates.',
    base: '/api/export/applications',
  },
  {
    title: 'Companies',
    description: 'Company CRM records — website, industry, HQ, notes.',
    base: '/api/export/companies',
  },
  {
    title: 'Contacts',
    description: 'Recruiters and other contacts with company and type.',
    base: '/api/export/contacts',
  },
  {
    title: 'Interviews',
    description: 'Scheduled interviews with results and notes.',
    base: '/api/export/interviews',
  },
] as const

export default async function ExportPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/export')

  return (
    <DashboardPageShell
      title="Export data"
      description="Download applications, companies, contacts, and interviews as CSV or JSON."
      actions={
        <ButtonLink href="/import" variant="secondary" size="md">
          Go to import
        </ButtonLink>
      }>
      <div className="grid gap-4 md:grid-cols-2">
        {EXPORTS.map((item) => (
          <Card key={item.base} className="shadow-level-1">
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <p className="text-body mb-4 text-neutral-600">{item.description}</p>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={`${item.base}?format=csv`} variant="primary" size="md">
                <Download className="size-4" aria-hidden />
                CSV
              </ButtonLink>
              <ButtonLink href={`${item.base}?format=json`} variant="secondary" size="md">
                <Download className="size-4" aria-hidden />
                JSON
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>
    </DashboardPageShell>
  )
}
