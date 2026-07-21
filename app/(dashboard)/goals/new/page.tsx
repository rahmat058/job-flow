import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { GoalForm } from '@/components/goals/goal-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'New goal · JobFlow' }

function weekBounds() {
  const now = new Date()
  const day = (now.getUTCDay() + 6) % 7
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day))
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 6)
  return {
    periodStart: start.toISOString().slice(0, 10),
    periodEnd: end.toISOString().slice(0, 10),
  }
}

export default async function NewGoalPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/goals/new')

  const { periodStart, periodEnd } = weekBounds()

  return (
    <DashboardPageShell title="New goal" description="Define a weekly target for your job search.">
      <Card className="shadow-level-1">
        <GoalForm
          mode="create"
          defaults={{
            metric: 'APPLICATIONS_PER_WEEK',
            label: '',
            targetValue: '10',
            periodStart,
            periodEnd,
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
