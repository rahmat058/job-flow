import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteInterviewButton } from '@/components/interviews/delete-interview-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import {
  interviewResultLabel,
  interviewTypeLabel,
  mapInterviewResultToBadge,
} from '@/lib/interviews/result-badge'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listInterviews } from '@/lib/services/interviews.service'

export const metadata: Metadata = { title: 'Interviews · JobFlow' }

export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/interviews')

  const params = await searchParams
  const query = parseTableQuery(params, { pageSize: 10, sort: 'scheduledAt', sortDir: 'asc' })
  const [listed, prefs] = await Promise.all([
    listInterviews(user.id, {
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
      title="Interviews"
      description="Schedule and prepare for every conversation."
      actions={
        <ButtonLink href="/interviews/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New interview
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No interviews yet"
              description="Schedule an interview from one of your applications."
            />
          }
          columns={[
            { id: 'interview', header: 'Interview', sortable: true, sortKey: 'title' },
            { id: 'application', header: 'Application' },
            { id: 'scheduled', header: 'Scheduled', sortable: true, sortKey: 'scheduledAt' },
            { id: 'result', header: 'Result', sortable: true, sortKey: 'result' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((interview) => ({
            id: interview.id,
            cells: [
              <div key="interview">
                <p className="font-semibold text-neutral-900">{interview.title}</p>
                <p className="text-small text-neutral-500">{interviewTypeLabel(interview.type)}</p>
              </div>,
              `${interview.application.jobTitle} · ${interview.application.company?.name ?? 'Unknown company'}`,
              formatUserDateTime(interview.scheduledAt, prefs),
              <Badge key="result" status={mapInterviewResultToBadge(interview.result)}>
                {interviewResultLabel(interview.result)}
              </Badge>,
              <TableRowActions
                key="actions"
                viewHref={`/interviews/${interview.id}`}
                editHref={`/interviews/${interview.id}/edit`}
                label={`Actions for ${interview.title}`}
                menuExtra={
                  <DeleteInterviewButton id={interview.id} name={interview.title} variant="menu" />
                }
              />,
            ],
          }))}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
