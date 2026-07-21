import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ResumeCreateForm } from '@/components/resumes/resume-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'New resume · JobFlow' }

export default async function NewResumePage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/resumes/new')

  return (
    <DashboardPageShell
      title="New resume"
      description="Add a resume to your library with an initial version (text and/or file URL).">
      <Card className="shadow-level-1">
        <ResumeCreateForm
          defaults={{
            name: '',
            targetRole: '',
            notes: '',
            version: 'v1',
            content: '',
            fileUrl: '',
            fileName: '',
            versionNotes: '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
