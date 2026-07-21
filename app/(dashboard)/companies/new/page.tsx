import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CompanyForm } from '@/components/companies/company-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'New company · JobFlow',
}

export default async function NewCompanyPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/companies/new')

  return (
    <DashboardPageShell title="New company" description="Add a company to your CRM-lite workspace.">
      <Card className="shadow-level-1">
        <CompanyForm
          mode="create"
          defaults={{
            name: '',
            website: '',
            linkedInUrl: '',
            industry: '',
            size: '',
            headquarters: '',
            careersPage: '',
            description: '',
            notes: '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
