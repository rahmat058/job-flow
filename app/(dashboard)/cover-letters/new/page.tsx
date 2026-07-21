import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CoverLetterCreateForm } from '@/components/cover-letters/cover-letter-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'New cover letter · JobFlow' }

export default async function NewCoverLetterPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/cover-letters/new')

  return (
    <DashboardPageShell
      title="New cover letter"
      description="Create a template with tags and an initial version.">
      <Card className="shadow-level-1">
        <CoverLetterCreateForm
          defaults={{
            name: '',
            tags: '',
            version: 'v1',
            content: '',
            versionNotes: '',
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
