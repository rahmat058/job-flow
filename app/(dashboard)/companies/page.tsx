import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Plus } from 'lucide-react'
import { CompanyLogo } from '@/components/companies/company-logo'
import { DeleteCompanyButton } from '@/components/companies/delete-company-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { requireSessionUser } from '@/lib/auth'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listCompanies } from '@/lib/services/companies.service'

export const metadata: Metadata = {
  title: 'Companies · JobFlow',
}

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/companies')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : undefined
  const query = parseTableQuery(params, { pageSize: 10, sort: 'updatedAt', sortDir: 'desc' })
  const listed = await listCompanies(user.id, {
    q,
    skip: query.skip,
    take: query.pageSize,
    sort: query.sort,
    sortDir: query.sortDir,
  })
  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  return (
    <DashboardPageShell
      title="Companies"
      description="Companies you track independently from applications."
      actions={
        <ButtonLink href="/companies/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New company
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No companies yet"
              description="Add a company, then link it when you create applications."
            />
          }
          columns={[
            { id: 'name', header: 'Company', sortable: true, sortKey: 'name' },
            { id: 'industry', header: 'Industry', sortable: true, sortKey: 'industry' },
            { id: 'apps', header: 'Apps' },
            { id: 'hq', header: 'HQ' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((company) => ({
            id: company.id,
            cells: [
              <span key="name" className="inline-flex items-center gap-2.5 font-semibold text-neutral-900">
                <CompanyLogo name={company.name} logoUrl={company.logoUrl} size="sm" />
                {company.name}
              </span>,
              company.industry ? (
                <Badge key="industry" status="industry">
                  {company.industry}
                </Badge>
              ) : (
                '—'
              ),
              company._count.applications,
              company.headquarters ?? '—',
              <TableRowActions
                key="actions"
                viewHref={`/companies/${company.id}`}
                editHref={`/companies/${company.id}/edit`}
                label={`Actions for ${company.name}`}
                menuExtra={<DeleteCompanyButton id={company.id} name={company.name} variant="menu" />}
              />,
            ],
          }))}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
