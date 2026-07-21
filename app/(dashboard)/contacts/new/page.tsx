import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ContactForm } from '@/components/contacts/contact-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { listCompanies } from '@/lib/services/companies.service'

export const metadata: Metadata = { title: 'New contact · JobFlow' }

export default async function NewContactPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/contacts/new')

  const companies = await listCompanies(user.id)
  const companyOptions = companies.rows.map(({ id, name }) => ({ id, name }))

  return (
    <DashboardPageShell title="New contact" description="Add a person to your job-search CRM.">
      <Card className="shadow-level-1">
        <ContactForm
          mode="create"
          companies={companyOptions}
          defaults={{
            fullName: '',
            jobTitle: '',
            email: '',
            phone: '',
            linkedInUrl: '',
            contactType: 'OTHER',
            companyId: '',
            notes: '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
