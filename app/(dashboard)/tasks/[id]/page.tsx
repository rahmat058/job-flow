import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { CompleteTaskButton } from '@/components/tasks/complete-task-button'
import { DeleteTaskButton } from '@/components/tasks/delete-task-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import { mapPriorityToBadge, priorityLabel } from '@/lib/applications/stage-badge'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate, formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { getTask } from '@/lib/services/tasks.service'
import { mapTaskStatusToBadge, taskStatusLabel } from '@/lib/tasks/status-badge'

export const metadata: Metadata = { title: 'Task · JobFlow' }

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/tasks')
  const { id } = await params
  const [task, prefs] = await Promise.all([getTask(user.id, id), getDisplayPreferences(user.id)])
  if (!task) notFound()

  return (
    <DashboardPageShell
      title={task.title}
      description={
        task.application
          ? `${task.application.jobTitle} · ${task.application.company?.name ?? 'Unknown company'}`
          : 'Unlinked task'
      }
      actions={
        <DetailPageActions>
          <CompleteTaskButton
            id={task.id}
            completed={task.status === 'COMPLETED'}
            variant="button"
          />
          <EditButtonLink href={`/tasks/${task.id}/edit`} />
          <DeleteTaskButton id={task.id} name={task.title} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Task details</CardTitle>
          </CardHeader>
          <dl className="space-y-3 text-body">
            <div>
              <dt className="text-xsmall font-semibold uppercase text-neutral-500">Status</dt>
              <dd>
                <Badge status={mapTaskStatusToBadge(task.status)}>
                  {taskStatusLabel(task.status)}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold uppercase text-neutral-500">Priority</dt>
              <dd>
                <Badge status={mapPriorityToBadge(task.priority)}>
                  {priorityLabel(task.priority)}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold uppercase text-neutral-500">Due date</dt>
              <dd>{task.dueDate ? formatUserDate(task.dueDate, prefs) : '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold uppercase text-neutral-500">Reminder</dt>
              <dd>{task.reminderAt ? formatUserDateTime(task.reminderAt, prefs) : '—'}</dd>
            </div>
          </dl>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <p className="whitespace-pre-wrap text-body text-neutral-700">
            {task.description ?? 'No description added.'}
          </p>
        </Card>
      </div>
    </DashboardPageShell>
  )
}
