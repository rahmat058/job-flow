import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Briefcase, Building2, CalendarDays, CheckCircle2, Layers } from 'lucide-react'
import { ActivityTrendChart } from '@/components/dashboard/activity-trend-chart'
import { HiringPipelineChart } from '@/components/dashboard/hiring-pipeline-chart'
import { FollowUpsWidget } from '@/components/dashboard/follow-ups-widget'
import { TodayTasksWidget } from '@/components/dashboard/today-tasks-widget'
import { UpcomingInterviewsWidget } from '@/components/dashboard/upcoming-interviews-widget'
import {
  RecentApplicationsTable,
  RecentCompaniesTable,
  type RecentApplicationRow,
} from '@/components/dashboard/recent-tables'
import { DashboardStatCard } from '@/components/dashboard/stat-card'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { mapStageToBadge, remoteLabel } from '@/lib/applications/stage-badge'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import {
  getApplicationActivityMonthly,
  getHiringPipelineWeekly,
  getMvpRates,
  getPeriodApplicationCounts,
} from '@/lib/dashboard/metrics'
import prisma from '@/lib/prisma'
import { listFollowUpRecommendations } from '@/lib/services/follow-ups.service'
import { listUpcoming } from '@/lib/services/interviews.service'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { listTodayAndOverdue } from '@/lib/services/tasks.service'

export const metadata: Metadata = {
  title: 'Dashboard · JobFlow',
}

export default async function DashboardPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/dashboard')

  const terminalSlugs = ['accepted', 'rejected', 'withdrawn', 'ghosted']

  const [
    totalApplications,
    activeApplications,
    interviewCount,
    offerCount,
    companyCount,
    recentApplications,
    recentCompanies,
    pipelineData,
    activityData,
    rates,
    todayTasks,
    upcomingInterviews,
    followUps,
    periodCounts,
  ] = await Promise.all([
    prisma.application.count({ where: { userId: user.id, ...NOT_DELETED } }),
    prisma.application.count({
      where: {
        userId: user.id,
        ...NOT_DELETED,
        stage: { slug: { notIn: terminalSlugs } },
      },
    }),
    prisma.interview.count({ where: { userId: user.id, ...NOT_DELETED } }),
    prisma.application.count({
      where: {
        userId: user.id,
        ...NOT_DELETED,
        stage: { slug: { in: ['offer', 'accepted'] } },
      },
    }),
    prisma.company.count({ where: { userId: user.id, ...NOT_DELETED } }),
    prisma.application.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: {
        company: { select: { name: true } },
        stage: { select: { slug: true, name: true } },
      },
    }),
    prisma.company.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: {
        _count: { select: { applications: { where: NOT_DELETED } } },
      },
    }),
    getHiringPipelineWeekly(user.id),
    getApplicationActivityMonthly(user.id),
    getMvpRates(user.id),
    listTodayAndOverdue(user.id),
    listUpcoming(user.id),
    listFollowUpRecommendations(user.id, 8),
    getPeriodApplicationCounts(user.id),
  ])

  const applicationRows: RecentApplicationRow[] = recentApplications.map((app, index) => ({
    id: app.id,
    jobTitle: app.jobTitle,
    companyName: app.company?.name ?? 'Unknown company',
    status: mapStageToBadge(app.stage.slug),
    location: app.location ?? '—',
    remoteLabel: remoteLabel(app.remoteType),
    imageIndex: index,
  }))

  const companyRows = recentCompanies.map((c, index) => ({
    id: c.id,
    name: c.name,
    industry: c.industry ?? '',
    applications: c._count.applications,
    headquarters: c.headquarters ?? '',
    imageIndex: index,
  }))

  const prefs = await getDisplayPreferences(user.id)
  const upcomingInterviewRows = upcomingInterviews.map((interview) => ({
    id: interview.id,
    title: interview.title,
    scheduledLabel: formatUserDateTime(interview.scheduledAt, prefs),
    application: interview.application,
  }))

  return (
    <main className="space-y-5 p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardStatCard
          label="Applications"
          value={String(totalApplications).padStart(2, '0')}
          icon={<Briefcase className="size-5" />}
        />
        <DashboardStatCard
          label="Active"
          value={String(activeApplications).padStart(2, '0')}
          icon={<Layers className="size-5" />}
        />
        <DashboardStatCard
          label="Interviews"
          value={String(interviewCount).padStart(2, '0')}
          icon={<CalendarDays className="size-5" />}
        />
        <DashboardStatCard
          label="Offers"
          value={String(offerCount).padStart(2, '0')}
          icon={<CheckCircle2 className="size-5" />}
        />
        <DashboardStatCard
          label="Companies"
          value={String(companyCount).padStart(2, '0')}
          icon={<Building2 className="size-5" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <HiringPipelineChart data={pipelineData} />
        <ActivityTrendChart data={activityData} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">This week</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{periodCounts.week}</p>
          <p className="text-xsmall mt-1 text-neutral-500">applications created</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">This month</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{periodCounts.month}</p>
          <p className="text-xsmall mt-1 text-neutral-500">applications created</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Follow-ups</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{periodCounts.followUpsNeeded}</p>
          <p className="text-xsmall mt-1 text-neutral-500">stale active apps</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Response rate</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{rates.responseRate}%</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Interview rate</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{rates.interviewRate}%</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Offer rate</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{rates.offerRate}%</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <RecentApplicationsTable rows={applicationRows} />
        <RecentCompaniesTable rows={companyRows} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <TodayTasksWidget tasks={todayTasks} />
        <UpcomingInterviewsWidget interviews={upcomingInterviewRows} />
      </div>

      <FollowUpsWidget items={followUps} />
    </main>
  )
}
