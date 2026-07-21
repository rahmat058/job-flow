import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ContactForm } from '@/components/contacts/contact-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { listCompanies } from '@/lib/services/companies.service'
import { getContact } from '@/lib/services/contacts.service'

export const metadata: Metadata = { title: 'Edit contact · JobFlow' }

export default async function EditContactPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/contacts')

  const { id } = await params
  const [contact, companiesResult] = await Promise.all([getContact(user.id, id), listCompanies(user.id)])
  if (!contact) notFound()
  const companies = companiesResult.rows

  return (
    <DashboardPageShell title="Edit contact" description={contact.fullName}>
      <Card className="shadow-level-1">
        <ContactForm
          mode="edit"
          contactId={contact.id}
          companies={companies.map(({ id: companyId, name }) => ({ id: companyId, name }))}
          defaults={{
            fullName: contact.fullName,
            jobTitle: contact.jobTitle ?? '',
            email: contact.email ?? '',
            phone: contact.phone ?? '',
            linkedInUrl: contact.linkedInUrl ?? '',
            contactType: contact.contactType,
            companyId: contact.companyId ?? '',
            notes: contact.notes ?? '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
