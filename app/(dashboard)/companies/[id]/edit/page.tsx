import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { CompanyForm } from '@/components/companies/company-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'Edit company · JobFlow',
}

export default async function EditCompanyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/companies')

  const { id } = await params
  const company = await prisma.company.findFirst({
    where: { id, userId: user.id, ...NOT_DELETED },
  })
  if (!company) notFound()

  return (
    <DashboardPageShell title="Edit company" description={company.name}>
      <Card className="shadow-level-1">
        <CompanyForm
          mode="edit"
          companyId={company.id}
          defaults={{
            name: company.name,
            website: company.website ?? '',
            linkedInUrl: company.linkedInUrl ?? '',
            industry: company.industry ?? '',
            size: company.size ?? '',
            headquarters: company.headquarters ?? '',
            careersPage: company.careersPage ?? '',
            description: company.description ?? '',
            notes: company.notes ?? '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
