import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { CompleteTaskButton } from '@/components/tasks/complete-task-button'
import { DeleteTaskButton } from '@/components/tasks/delete-task-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listTasks } from '@/lib/services/tasks.service'
import { mapPriorityToBadge, priorityLabel } from '@/lib/applications/stage-badge'
import { mapTaskStatusToBadge, taskStatusLabel } from '@/lib/tasks/status-badge'
import { cn } from '@/lib/utils/cn'

export const metadata: Metadata = { title: 'Tasks · JobFlow' }

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/tasks')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : undefined
  const status = typeof params.status === 'string' ? params.status : undefined
  const query = parseTableQuery(params, { pageSize: 10, sort: 'dueDate', sortDir: 'asc' })
  const [listed, prefs] = await Promise.all([
    listTasks(user.id, {
      q,
      status,
      skip: query.skip,
      take: query.pageSize,
      sort: query.sort,
      sortDir: query.sortDir,
    }),
    getDisplayPreferences(user.id),
  ])
  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  return (
    <DashboardPageShell
      title="Tasks"
      description="Keep follow-ups and preparation work on track."
      actions={
        <ButtonLink href="/tasks/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New task
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No tasks yet"
              description="Create a task for your next follow-up or preparation step."
            />
          }
          columns={[
            { id: 'task', header: 'Task', sortable: true, sortKey: 'title' },
            { id: 'application', header: 'Application' },
            { id: 'due', header: 'Due', sortable: true, sortKey: 'dueDate' },
            { id: 'status', header: 'Status', sortable: true, sortKey: 'status' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((task) => {
            const overdue =
              Boolean(task.dueDate) &&
              task.dueDate! < startOfToday &&
              task.status !== 'COMPLETED' &&
              task.status !== 'CANCELLED'
            return {
              id: task.id,
              cells: [
                <div key="task">
                  <p className="font-semibold text-neutral-900">{task.title}</p>
                  <div className="mt-1">
                    <Badge status={mapPriorityToBadge(task.priority)}>
                      {priorityLabel(task.priority)}
                    </Badge>
                  </div>
                </div>,
                task.application
                  ? `${task.application.jobTitle} · ${task.application.company?.name ?? 'Unknown company'}`
                  : '—',
                <span key="due" className={cn(overdue && 'font-semibold text-coral-600')}>
                  {task.dueDate ? formatUserDate(task.dueDate, prefs) : '—'}
                </span>,
                <Badge key="status" status={mapTaskStatusToBadge(task.status)}>
                  {taskStatusLabel(task.status)}
                </Badge>,
                <TableRowActions
                  key="actions"
                  viewHref={`/tasks/${task.id}`}
                  editHref={`/tasks/${task.id}/edit`}
                  label={`Actions for ${task.title}`}
                  menuExtra={
                    <>
                      <CompleteTaskButton
                        id={task.id}
                        completed={task.status === 'COMPLETED'}
                        variant="menu"
                      />
                      <DeleteTaskButton id={task.id} name={task.title} variant="menu" />
                    </>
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
