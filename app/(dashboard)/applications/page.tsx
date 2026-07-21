import type { Metadata } from 'next'
import { Suspense } from 'react'
import prisma from '@/lib/prisma'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteApplicationButton } from '@/components/applications/delete-application-button'
import { ApplicationsFilters } from '@/components/applications/applications-filters'
import { SavedViewsBar } from '@/components/applications/saved-views-bar'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { mapStageToBadge, remoteLabel } from '@/lib/applications/stage-badge'
import { requireSessionUser } from '@/lib/auth'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listApplications } from '@/lib/services/applications.service'
import { listSavedViews } from '@/lib/services/saved-views.service'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import type { ApplicationListFilters } from '@/lib/services/applications.service'

export const metadata: Metadata = {
  title: 'Applications · JobFlow',
}

function pickFilter(params: Record<string, string | string[] | undefined>, key: string): string | undefined {
  const raw = params[key]
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined
}

function parseFilters(params: Record<string, string | string[] | undefined>): ApplicationListFilters {
  const priorityRaw = pickFilter(params, 'priority')
  const priority =
    priorityRaw === 'LOW' || priorityRaw === 'MEDIUM' || priorityRaw === 'HIGH' || priorityRaw === 'URGENT'
      ? priorityRaw
      : undefined

  const remoteRaw = pickFilter(params, 'remoteType')
  const remoteType = remoteRaw === 'REMOTE' || remoteRaw === 'HYBRID' || remoteRaw === 'ONSITE' ? remoteRaw : undefined

  const employmentRaw = pickFilter(params, 'employmentType')
  const employmentType =
    employmentRaw === 'FULL_TIME' ||
    employmentRaw === 'PART_TIME' ||
    employmentRaw === 'CONTRACT' ||
    employmentRaw === 'INTERNSHIP' ||
    employmentRaw === 'FREELANCE'
      ? employmentRaw
      : undefined

  return {
    q: pickFilter(params, 'q'),
    stageId: pickFilter(params, 'stageId'),
    priority,
    companyId: pickFilter(params, 'companyId'),
    jobSourceId: pickFilter(params, 'jobSourceId'),
    remoteType,
    employmentType,
    location: pickFilter(params, 'location'),
    appliedFrom: pickFilter(params, 'appliedFrom'),
    appliedTo: pickFilter(params, 'appliedTo'),
    salaryMin: pickFilter(params, 'salaryMin'),
    skill: pickFilter(params, 'skill'),
    resumeId: pickFilter(params, 'resumeId'),
  }
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/applications')

  const params = await searchParams
  const filters = parseFilters(params)
  const query = parseTableQuery(params, { pageSize: 10, sort: 'updatedAt', sortDir: 'desc' })

  const [stages, companies, sources, resumes, listed, savedViews] = await Promise.all([
    prisma.applicationStage.findMany({
      where: { userId: user.id },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.company.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
      take: 200,
    }),
    prisma.jobSource.findMany({
      where: { userId: user.id },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.resume.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    listApplications(user.id, {
      ...filters,
      skip: query.skip,
      take: query.pageSize,
      sort: query.sort,
      sortDir: query.sortDir,
    }),
    listSavedViews(user.id),
  ])

  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  return (
    <DashboardPageShell
      title="Applications"
      description="Track every role you apply to — search, filter, and update status."
      actions={
        <ButtonLink href="/applications/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New application
        </ButtonLink>
      }>
      <div className="mb-4">
        <SavedViewsBar
          views={savedViews.map((v) => ({
            id: v.id,
            name: v.name,
            filters: v.filters,
            isDefault: v.isDefault,
          }))}
          currentFilters={filters}
        />
      </div>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          filters={
            <Suspense fallback={null}>
              <ApplicationsFilters stages={stages} companies={companies} sources={sources} resumes={resumes} />
            </Suspense>
          }
          pagination={pagination}
          empty={
            <EmptyState
              title="No applications yet"
              description="Create your first application to start filling the pipeline."
            />
          }
          columns={[
            { id: 'job', header: 'Job', sortable: true, sortKey: 'jobTitle' },
            { id: 'status', header: 'Status' },
            { id: 'workplace', header: 'Workplace' },
            { id: 'location', header: 'Location', sortable: true, sortKey: 'location' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((app) => ({
            id: app.id,
            cells: [
              <div key="job">
                <div className="font-semibold text-neutral-900">{app.jobTitle}</div>
                <div className="text-small text-neutral-500">{app.company?.name ?? 'No company'}</div>
              </div>,
              <Badge key="status" status={mapStageToBadge(app.stage.slug)}>
                {app.stage.name}
              </Badge>,
              remoteLabel(app.remoteType),
              app.location ?? '—',
              <TableRowActions
                key="actions"
                viewHref={`/applications/${app.id}`}
                editHref={`/applications/${app.id}/edit`}
                label={`Actions for ${app.jobTitle}`}
                menuExtra={<DeleteApplicationButton id={app.id} jobTitle={app.jobTitle} variant="menu" />}
              />,
            ],
          }))}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
