import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { ApplicationForm } from '@/components/applications/application-form'
import { RestoreApplicationDraft } from '@/components/applications/restore-application-draft'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { listCoverLetterVersionOptions } from '@/lib/services/cover-letters.service'
import { listResumeVersionOptions } from '@/lib/services/resumes.service'
import prisma from '@/lib/prisma'
import { draftFromSearchParams } from '@/lib/marketing/hero-track'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'New application · JobFlow',
}

export default async function NewApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{
    draftTitle?: string
    draftLocation?: string
    /** @deprecated legacy hero params — still accepted */
    jobTitle?: string
    location?: string
  }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/applications/new')

  const params = await searchParams
  const draft = draftFromSearchParams(params)
  const draftJobTitle = draft.jobTitle
  const draftLocation = draft.location

  const [stages, companies, sources, resumeVersions, coverLetterVersions] = await Promise.all([
    prisma.applicationStage.findMany({
      where: { userId: user.id },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
    prisma.company.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    prisma.jobSource.findMany({
      where: { userId: user.id },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
    listResumeVersionOptions(user.id),
    listCoverLetterVersionOptions(user.id),
  ])

  const defaultStage =
    stages.find((s) => s.slug === 'applied') ?? stages.find((s) => s.slug === 'wishlist') ?? stages[0]

  if (!defaultStage) {
    return (
      <DashboardPageShell title="New application">
        <Card className="shadow-level-1">
          <p className="text-body text-neutral-600">
            No pipeline stages found. Sign out and register again, or re-seed the database.
          </p>
        </Card>
      </DashboardPageShell>
    )
  }

  return (
    <DashboardPageShell
      title="New application"
      description="Add a role you found elsewhere to your private JobFlow pipeline.">
      <Suspense fallback={null}>
        <RestoreApplicationDraft />
      </Suspense>
      <Card className="shadow-level-1">
        <ApplicationForm
          mode="create"
          options={{
            stages,
            companies,
            sources,
            resumeVersions,
            coverLetterVersions,
          }}
          defaults={{
            jobTitle: draftJobTitle,
            companyId: '',
            stageId: defaultStage.id,
            jobSourceId: '',
            jobUrl: '',
            location: draftLocation,
            remoteType: '',
            employmentType: '',
            salaryMin: '',
            salaryMax: '',
            salaryCurrency: 'USD',
            appliedAt: new Date().toISOString().slice(0, 10),
            closingDate: '',
            priority: 'MEDIUM',
            resumeVersionId: '',
            coverLetterVersionId: '',
            jobDescription: '',
            requirements: '',
            responsibilities: '',
            benefits: '',
            personalNotes: '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
