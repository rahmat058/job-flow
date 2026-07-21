import 'server-only'

import { accelerateArgs, DASHBOARD_CACHE } from '@/lib/api/accelerate-cache'
import { getApplicationActivityMonthly, getHiringPipelineWeekly, getMvpRates } from '@/lib/dashboard/metrics'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export async function getDashboardSnapshot(userId: string) {
  const terminalSlugs = ['accepted', 'rejected', 'withdrawn', 'ghosted']

  const [
    totalApplications,
    activeApplications,
    interviewCount,
    offerCount,
    companyCount,
    recentApplications,
    recentCompanies,
    pipelineWeekly,
    activityMonthly,
    rates,
  ] = await Promise.all([
    prisma.application.count(accelerateArgs({ where: { userId, ...NOT_DELETED } }, DASHBOARD_CACHE)),
    prisma.application.count(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            stage: { slug: { notIn: terminalSlugs } },
          },
        },
        DASHBOARD_CACHE,
      ),
    ),
    prisma.interview.count(accelerateArgs({ where: { userId, ...NOT_DELETED } }, DASHBOARD_CACHE)),
    prisma.application.count(
      accelerateArgs(
        {
          where: {
            userId,
            ...NOT_DELETED,
            stage: { slug: { in: ['offer', 'accepted'] } },
          },
        },
        DASHBOARD_CACHE,
      ),
    ),
    prisma.company.count(accelerateArgs({ where: { userId, ...NOT_DELETED } }, DASHBOARD_CACHE)),
    prisma.application.findMany(
      accelerateArgs(
        {
          where: { userId, ...NOT_DELETED },
          orderBy: { updatedAt: 'desc' as const },
          take: 5,
          include: {
            company: { select: { name: true } },
            stage: { select: { slug: true, name: true } },
          },
        },
        DASHBOARD_CACHE,
      ),
    ),
    prisma.company.findMany(
      accelerateArgs(
        {
          where: { userId, ...NOT_DELETED },
          orderBy: { updatedAt: 'desc' as const },
          take: 5,
          include: {
            _count: { select: { applications: { where: NOT_DELETED } } },
          },
        },
        DASHBOARD_CACHE,
      ),
    ),
    getHiringPipelineWeekly(userId),
    getApplicationActivityMonthly(userId),
    getMvpRates(userId),
  ])

  return {
    kpis: {
      totalApplications,
      activeApplications,
      interviewCount,
      offerCount,
      companyCount,
    },
    rates,
    pipelineWeekly,
    activityMonthly,
    recentApplications,
    recentCompanies,
  }
}
