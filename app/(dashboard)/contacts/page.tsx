import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteContactButton } from '@/components/contacts/delete-contact-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { requireSessionUser } from '@/lib/auth'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listContacts } from '@/lib/services/contacts.service'

export const metadata: Metadata = { title: 'Contacts · JobFlow' }

function labelContactType(type: string) {
  return type
    .toLowerCase()
    .split('_')
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ')
}

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/contacts')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : undefined
  const query = parseTableQuery(params, { pageSize: 10, sort: 'updatedAt', sortDir: 'desc' })
  const listed = await listContacts(user.id, {
    q,
    skip: query.skip,
    take: query.pageSize,
    sort: query.sort,
    sortDir: query.sortDir,
  })
  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  return (
    <DashboardPageShell
      title="Contacts"
      description="Recruiters, hiring managers, and referrals in your job-search CRM."
      actions={
        <ButtonLink href="/contacts/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New contact
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No contacts yet"
              description="Add people you meet during your job search and link them to companies."
            />
          }
          columns={[
            { id: 'contact', header: 'Contact', sortable: true, sortKey: 'fullName' },
            { id: 'company', header: 'Company' },
            { id: 'type', header: 'Type' },
            { id: 'apps', header: 'Linked apps' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((contact) => ({
            id: contact.id,
            cells: [
              <div key="contact">
                <p className="font-semibold text-neutral-900">{contact.fullName}</p>
                <p className="text-small text-neutral-500">
                  {contact.jobTitle ?? contact.email ?? '—'}
                </p>
              </div>,
              contact.company?.name ?? '—',
              labelContactType(contact.contactType),
              contact._count.applications,
              <TableRowActions
                key="actions"
                viewHref={`/contacts/${contact.id}`}
                editHref={`/contacts/${contact.id}/edit`}
                label={`Actions for ${contact.fullName}`}
                menuExtra={
                  <DeleteContactButton id={contact.id} name={contact.fullName} variant="menu" />
                }
              />,
            ],
          }))}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
