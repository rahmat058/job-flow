import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ResumeMetaForm } from '@/components/resumes/resume-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { getResume } from '@/lib/services/resumes.service'

export const metadata: Metadata = { title: 'Edit resume · JobFlow' }

export default async function EditResumePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/resumes')

  const { id } = await params
  const resume = await getResume(user.id, id)
  if (!resume) notFound()

  return (
    <DashboardPageShell title="Edit resume" description={resume.name}>
      <Card className="shadow-level-1">
        <ResumeMetaForm
          resumeId={resume.id}
          defaults={{
            name: resume.name,
            targetRole: resume.targetRole ?? '',
            notes: resume.notes ?? '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
