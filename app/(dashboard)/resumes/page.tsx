import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteResumeButton } from '@/components/resumes/delete-resume-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listResumes } from '@/lib/services/resumes.service'

export const metadata: Metadata = { title: 'Resumes · JobFlow' }

export default async function ResumesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/resumes')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : undefined
  const query = parseTableQuery(params, { pageSize: 10, sort: 'updatedAt', sortDir: 'desc' })
  const [listed, prefs] = await Promise.all([
    listResumes(user.id, {
      q,
      skip: query.skip,
      take: query.pageSize,
      sort: query.sort,
      sortDir: query.sortDir,
    }),
    getDisplayPreferences(user.id),
  ])
  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  return (
    <DashboardPageShell
      title="Resumes"
      description="Version your CVs and link the right one to each application."
      actions={
        <ButtonLink href="/resumes/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New resume
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No resumes yet"
              description="Create a resume library entry, then add versions with text or a file URL."
            />
          }
          columns={[
            { id: 'name', header: 'Resume', sortable: true, sortKey: 'name' },
            { id: 'role', header: 'Target role', sortable: true, sortKey: 'targetRole' },
            { id: 'latest', header: 'Latest version' },
            { id: 'versions', header: 'Versions' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((resume) => {
            const latest = resume.versions[0]
            return {
              id: resume.id,
              cells: [
                <div key="name">
                  <p className="font-semibold text-neutral-900">{resume.name}</p>
                  <p className="text-small text-neutral-500">
                    Updated {formatUserDate(resume.updatedAt, prefs)}
                  </p>
                </div>,
                resume.targetRole ?? '—',
                latest ? latest.version : '—',
                resume._count.versions,
                <TableRowActions
                  key="actions"
                  viewHref={`/resumes/${resume.id}`}
                  editHref={`/resumes/${resume.id}/edit`}
                  label={`Actions for ${resume.name}`}
                  menuExtra={
                    <DeleteResumeButton id={resume.id} name={resume.name} variant="menu" />
                  }
                />,
              ],
            }
          })}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
