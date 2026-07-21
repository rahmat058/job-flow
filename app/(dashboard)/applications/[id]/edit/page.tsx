import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ApplicationForm } from '@/components/applications/application-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { listCoverLetterVersionOptions } from '@/lib/services/cover-letters.service'
import { listResumeVersionOptions } from '@/lib/services/resumes.service'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'Edit application · JobFlow',
}

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/applications')

  const { id } = await params
  const [application, stages, companies, sources, resumeVersions, coverLetterVersions] =
    await Promise.all([
      prisma.application.findFirst({
        where: { id, userId: user.id, ...NOT_DELETED },
      }),
      prisma.applicationStage.findMany({
        where: { userId: user.id },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, name: true },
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

  if (!application) notFound()

  return (
    <DashboardPageShell
      title="Edit application"
      description={application.jobTitle}>
      <Card className="shadow-level-1">
        <ApplicationForm
          mode="edit"
          applicationId={application.id}
          options={{
            stages,
            companies,
            sources,
            resumeVersions,
            coverLetterVersions,
          }}
          defaults={{
            jobTitle: application.jobTitle,
            companyId: application.companyId ?? '',
            stageId: application.stageId,
            jobSourceId: application.jobSourceId ?? '',
            jobUrl: application.jobUrl ?? '',
            location: application.location ?? '',
            remoteType: application.remoteType ?? '',
            employmentType: application.employmentType ?? '',
            salaryMin: application.salaryMin?.toString() ?? '',
            salaryMax: application.salaryMax?.toString() ?? '',
            salaryCurrency: application.salaryCurrency ?? 'USD',
            appliedAt: application.appliedAt
              ? application.appliedAt.toISOString().slice(0, 10)
              : '',
            closingDate: application.closingDate
              ? application.closingDate.toISOString().slice(0, 10)
              : '',
            priority: application.priority,
            resumeVersionId: application.resumeVersionId ?? '',
            coverLetterVersionId: application.coverLetterVersionId ?? '',
            jobDescription: application.jobDescription ?? '',
            requirements: application.requirements ?? '',
            responsibilities: application.responsibilities ?? '',
            benefits: application.benefits ?? '',
            personalNotes: application.personalNotes ?? '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
