import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { requireSessionUser } from '@/lib/auth'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ActivityTrendChart } from '@/components/dashboard/activity-trend-chart'
import { ConversionFunnelChart } from '@/components/dashboard/conversion-funnel-chart'
import { HiringPipelineChart } from '@/components/dashboard/hiring-pipeline-chart'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  getAdvancedRates,
  getApplicationActivityMonthly,
  getConversionFunnel,
  getHiringPipelineWeekly,
  getMvpRates,
} from '@/lib/dashboard/metrics'

export const metadata: Metadata = {
  title: 'Analytics · JobFlow',
}

function BreakdownCard({
  title,
  rows,
  valueLabel = 'Offer rate',
}: {
  title: string
  rows: { label: string; count: number; offerRate?: number }[]
  valueLabel?: string
}) {
  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="text-body text-neutral-500">Not enough data yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Segment</TableHead>
              <TableHead>Apps</TableHead>
              <TableHead className="text-right">{valueLabel}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.label}>
                <TableCell className="font-semibold text-neutral-900">{row.label}</TableCell>
                <TableCell>{row.count}</TableCell>
                <TableCell className="text-coral-600 text-right font-semibold">
                  {row.offerRate != null ? `${row.offerRate}%` : row.count}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}

export default async function AnalyticsPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/analytics')

  const [pipelineData, activityData, rates, advanced, funnel] = await Promise.all([
    getHiringPipelineWeekly(user.id),
    getApplicationActivityMonthly(user.id),
    getMvpRates(user.id),
    getAdvancedRates(user.id),
    getConversionFunnel(user.id),
  ])

  return (
    <DashboardPageShell
      title="Analytics"
      description="Rates, funnel, and performance by resume, role, location, remote, and source.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Rejection rate</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{advanced.rejectionRate}%</p>
        </Card>
        <Card className="shadow-level-1">
          <CardHeader className="mb-1">
            <CardTitle className="text-body">Ghost rate</CardTitle>
          </CardHeader>
          <p className="text-display text-coral-600 font-bold">{advanced.ghostRate}%</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ConversionFunnelChart data={funnel} />
        <HiringPipelineChart data={pipelineData} />
      </div>

      <ActivityTrendChart data={activityData} />

      <Card className="shadow-level-1">
        <CardHeader>
          <CardTitle>Source performance</CardTitle>
        </CardHeader>
        {advanced.bySource.length === 0 ? (
          <p className="text-body text-neutral-500">Not enough data yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Apps</TableHead>
                <TableHead>Interviews</TableHead>
                <TableHead>Offers</TableHead>
                <TableHead className="text-right">Interview %</TableHead>
                <TableHead className="text-right">Offer %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {advanced.bySource.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-semibold text-neutral-900">{row.label}</TableCell>
                  <TableCell>{row.applications}</TableCell>
                  <TableCell>{row.interviews}</TableCell>
                  <TableCell>{row.offers}</TableCell>
                  <TableCell className="text-coral-600 text-right font-semibold">{row.interviewRate}%</TableCell>
                  <TableCell className="text-coral-600 text-right font-semibold">{row.offerRate}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <BreakdownCard title="By resume" rows={advanced.byResume} />
        <BreakdownCard title="By role family" rows={advanced.byRole} />
        <BreakdownCard title="By location" rows={advanced.byLocation} />
        <BreakdownCard title="By remote type" rows={advanced.byRemote} />
      </div>
    </DashboardPageShell>
  )
}
