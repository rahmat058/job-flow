import {
  addDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  format,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns'
import { accelerateArgs, ANALYTICS_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export type HiringPipelinePoint = {
  day: string
  applied: number
  interviewed: number
  hired: number
}

export type ActivityTrendPoint = {
  month: string
  views: number
}

/** Last 7 days (Sat…Fri style labels) of stage-entry activity. */
export async function getHiringPipelineWeekly(userId: string): Promise<HiringPipelinePoint[]> {
  const end = new Date()
  const start = startOfWeek(subDays(end, 6), { weekStartsOn: 6 }) // Saturday-aligned week

  const history = await prisma.applicationStatusHistory.findMany(
    accelerateArgs(
      {
        where: {
          userId,
          changedAt: { gte: start, lte: end },
          toStage: {
            slug: { in: ['applied', 'interview', 'final-interview', 'offer', 'accepted'] },
          },
        },
        include: {
          toStage: { select: { slug: true } },
        },
      },
      ANALYTICS_CACHE,
    ),
  )

  const days = eachDayOfInterval({ start, end: addDays(start, 6) })
  return days.map((day) => {
    const key = format(day, 'yyyy-MM-dd')
    const items = history.filter((h) => format(h.changedAt, 'yyyy-MM-dd') === key)
    return {
      day: format(day, 'EEE'),
      applied: items.filter((h) => h.toStage.slug === 'applied').length,
      interviewed: items.filter((h) => ['interview', 'final-interview'].includes(h.toStage.slug)).length,
      hired: items.filter((h) => ['offer', 'accepted'].includes(h.toStage.slug)).length,
    }
  })
}

/** Created applications count by month for the last 7 months. */
export async function getApplicationActivityMonthly(userId: string): Promise<ActivityTrendPoint[]> {
  const end = endOfMonth(new Date())
  const start = startOfMonth(subMonths(end, 6))

  const applications = await prisma.application.findMany(
    accelerateArgs(
      {
        where: {
          userId,
          ...NOT_DELETED,
          createdAt: { gte: start, lte: end },
        },
        select: { createdAt: true },
      },
      ANALYTICS_CACHE,
    ),
  )

  return eachMonthOfInterval({ start, end }).map((month) => {
    const key = format(month, 'yyyy-MM')
    return {
      month: format(month, 'MMM'),
      views: applications.filter((a) => format(a.createdAt, 'yyyy-MM') === key).length,
    }
  })
}

export async function getMvpRates(userId: string) {
  const [total, responded, interviewedApps, offers] = await Promise.all([
    prisma.application.count(accelerateArgs({ where: { userId, ...NOT_DELETED } }, ANALYTICS_CACHE)),
    prisma.application.count(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            stage: {
              slug: {
                in: ['screening', 'assessment', 'interview', 'final-interview', 'offer', 'accepted', 'rejected'],
              },
            },
          },
        },
        ANALYTICS_CACHE,
      ),
    ),
    prisma.application.count(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            stage: {
              slug: { in: ['interview', 'final-interview', 'offer', 'accepted'] },
            },
          },
        },
        ANALYTICS_CACHE,
      ),
    ),
    prisma.application.count(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            stage: { slug: { in: ['offer', 'accepted'] } },
          },
        },
        ANALYTICS_CACHE,
      ),
    ),
  ])

  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100))

  return {
    total,
    responseRate: pct(responded),
    interviewRate: pct(interviewedApps),
    offerRate: pct(offers),
  }
}

/** Classic conversion funnel: Applications → Responses → Screenings → Interviews → Offers */
export type FunnelStage = { key: string; label: string; count: number; rate: number }

export async function getConversionFunnel(userId: string): Promise<FunnelStage[]> {
  const apps = await prisma.application.findMany(
    accelerateArgs(
      {
        where: { userId, ...NOT_DELETED },
        select: { stage: { select: { slug: true } } },
      },
      ANALYTICS_CACHE,
    ),
  )

  const total = apps.length
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100))

  const inSlugs = (slugs: string[]) => apps.filter((a) => slugs.includes(a.stage.slug)).length

  const responses = inSlugs([
    'screening',
    'assessment',
    'interview',
    'final-interview',
    'offer',
    'accepted',
    'rejected',
  ])
  const screenings = inSlugs(['screening', 'assessment', 'interview', 'final-interview', 'offer', 'accepted'])
  const interviews = inSlugs(['interview', 'final-interview', 'offer', 'accepted'])
  const offers = inSlugs(['offer', 'accepted'])

  return [
    { key: 'applications', label: 'Applications', count: total, rate: 100 },
    { key: 'responses', label: 'Responses', count: responses, rate: pct(responses) },
    { key: 'screenings', label: 'Screenings', count: screenings, rate: pct(screenings) },
    { key: 'interviews', label: 'Interviews', count: interviews, rate: pct(interviews) },
    { key: 'offers', label: 'Offers', count: offers, rate: pct(offers) },
  ]
}

export async function getPeriodApplicationCounts(userId: string) {
  const now = new Date()
  const weekAgo = subDays(now, 7)
  const monthAgo = subMonths(now, 1)

  const [week, month, followUpsNeeded] = await Promise.all([
    prisma.application.count({
      where: { userId, ...NOT_DELETED, createdAt: { gte: weekAgo } },
    }),
    prisma.application.count({
      where: { userId, ...NOT_DELETED, createdAt: { gte: monthAgo } },
    }),
    prisma.application.count({
      where: {
        userId,
        ...NOT_DELETED,
        updatedAt: { lte: weekAgo },
        stage: { isTerminal: false },
      },
    }),
  ])

  return { week, month, followUpsNeeded }
}

export type SourcePerformanceRow = {
  label: string
  applications: number
  interviews: number
  offers: number
  interviewRate: number
  offerRate: number
}

export async function getAdvancedRates(userId: string) {
  const apps = await prisma.application.findMany(
    accelerateArgs(
      {
        where: { userId, ...NOT_DELETED },
        select: {
          id: true,
          location: true,
          jobTitle: true,
          remoteType: true,
          stage: { select: { slug: true } },
          resumeVersion: { select: { resume: { select: { name: true } } } },
          jobSource: { select: { name: true } },
          _count: { select: { interviews: true } },
        },
      },
      ANALYTICS_CACHE,
    ),
  )

  const total = apps.length
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100))

  const rejected = apps.filter((a) => a.stage.slug === 'rejected').length
  const ghosted = apps.filter((a) => a.stage.slug === 'ghosted').length
  const offers = apps.filter((a) => ['offer', 'accepted'].includes(a.stage.slug)).length

  function groupRate(
    keyFn: (a: (typeof apps)[number]) => string | null | undefined,
  ): { label: string; count: number; offerRate: number }[] {
    const groups = new Map<string, { count: number; offers: number }>()
    for (const app of apps) {
      const key = keyFn(app)?.trim() || 'Unknown'
      const g = groups.get(key) ?? { count: 0, offers: 0 }
      g.count++
      if (['offer', 'accepted'].includes(app.stage.slug)) g.offers++
      groups.set(key, g)
    }
    return [...groups.entries()]
      .map(([label, g]) => ({
        label,
        count: g.count,
        offerRate: g.count === 0 ? 0 : Math.round((g.offers / g.count) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
  }

  const bySourceMap = new Map<string, { applications: number; interviews: number; offers: number }>()
  for (const app of apps) {
    const name = app.jobSource?.name ?? 'Unknown'
    const g = bySourceMap.get(name) ?? { applications: 0, interviews: 0, offers: 0 }
    g.applications++
    if (app._count.interviews > 0 || ['interview', 'final-interview', 'offer', 'accepted'].includes(app.stage.slug)) {
      g.interviews++
    }
    if (['offer', 'accepted'].includes(app.stage.slug)) g.offers++
    bySourceMap.set(name, g)
  }

  const bySource: SourcePerformanceRow[] = [...bySourceMap.entries()]
    .map(([label, g]) => ({
      label,
      applications: g.applications,
      interviews: g.interviews,
      offers: g.offers,
      interviewRate: g.applications === 0 ? 0 : Math.round((g.interviews / g.applications) * 100),
      offerRate: g.applications === 0 ? 0 : Math.round((g.offers / g.applications) * 100),
    }))
    .sort((a, b) => b.applications - a.applications)
    .slice(0, 8)

  return {
    rejectionRate: pct(rejected),
    ghostRate: pct(ghosted),
    offerRate: pct(offers),
    byResume: groupRate((a) => a.resumeVersion?.resume.name),
    byLocation: groupRate((a) => a.location),
    byRemote: groupRate((a) => a.remoteType ?? 'Unknown'),
    byRole: groupRate((a) => {
      const t = a.jobTitle.toLowerCase()
      if (t.includes('frontend') || t.includes('front-end')) return 'Frontend'
      if (t.includes('backend') || t.includes('back-end')) return 'Backend'
      if (t.includes('full')) return 'Full-stack'
      if (t.includes('product')) return 'Product'
      if (t.includes('data')) return 'Data'
      return 'Other'
    }),
    bySource,
  }
}
