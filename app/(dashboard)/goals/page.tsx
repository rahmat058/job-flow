import type { Metadata } from 'next'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteGoalButton } from '@/components/goals/delete-goal-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { goalMetricLabel } from '@/lib/goals/labels'
import { listGoals } from '@/lib/services/goals.service'
import { cn } from '@/lib/utils/cn'

export const metadata: Metadata = { title: 'Goals · JobFlow' }

export default async function GoalsPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/goals')

  const [goals, prefs] = await Promise.all([
    listGoals(user.id),
    getDisplayPreferences(user.id),
  ])

  return (
    <DashboardPageShell
      title="Goals"
      description="Weekly job-search targets with live progress from your activity."
      actions={
        <ButtonLink href="/goals/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New goal
        </ButtonLink>
      }>
      {goals.length === 0 ? (
        <EmptyState
          title="No goals yet"
          description="Set a weekly application or networking target to stay on pace."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentValue / Math.max(goal.targetValue, 1)) * 100))
            const title = goal.label?.trim() || goalMetricLabel(goal.metric)
            return (
              <Card key={goal.id} className="shadow-level-1">
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div>
                    <CardTitle>{title}</CardTitle>
                    <p className="text-small mt-1 text-neutral-500">
                      {formatUserDate(goal.periodStart, prefs)} –{' '}
                      {formatUserDate(goal.periodEnd, prefs)}
                    </p>
                  </div>
                  <DeleteGoalButton id={goal.id} name={title} />
                </CardHeader>
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <p className="text-h3 font-semibold text-neutral-900">
                      {goal.currentValue}
                      <span className="text-body font-medium text-neutral-500">
                        {' '}
                        / {goal.targetValue}
                      </span>
                    </p>
                    <p
                      className={cn(
                        'text-small font-semibold',
                        pct >= 100 ? 'text-[#15803D]' : 'text-primary-700',
                      )}>
                      {pct}%
                    </p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        pct >= 100 ? 'bg-[#22C55E]' : 'bg-primary-700',
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xsmall text-neutral-500">{goalMetricLabel(goal.metric)}</p>
                  <ButtonLink href={`/goals/${goal.id}/edit`} variant="link" size="sm">
                    Edit goal
                  </ButtonLink>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </DashboardPageShell>
  )
}
