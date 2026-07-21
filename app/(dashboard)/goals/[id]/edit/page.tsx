import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { GoalForm } from '@/components/goals/goal-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { getGoal } from '@/lib/services/goals.service'

export const metadata: Metadata = { title: 'Edit goal · JobFlow' }

export default async function EditGoalPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/goals')

  const { id } = await params
  const goal = await getGoal(user.id, id)
  if (!goal) notFound()

  return (
    <DashboardPageShell title="Edit goal" description={goal.label ?? 'Update target or period'}>
      <Card className="shadow-level-1">
        <GoalForm
          mode="edit"
          goalId={goal.id}
          defaults={{
            metric: goal.metric,
            label: goal.label ?? '',
            targetValue: String(goal.targetValue),
            periodStart: goal.periodStart.toISOString().slice(0, 10),
            periodEnd: goal.periodEnd.toISOString().slice(0, 10),
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
