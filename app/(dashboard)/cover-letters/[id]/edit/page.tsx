import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { CoverLetterMetaForm } from '@/components/cover-letters/cover-letter-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { getCoverLetter } from '@/lib/services/cover-letters.service'

export const metadata: Metadata = { title: 'Edit cover letter · JobFlow' }

export default async function EditCoverLetterPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/cover-letters')

  const { id } = await params
  const letter = await getCoverLetter(user.id, id)
  if (!letter) notFound()

  return (
    <DashboardPageShell title="Edit cover letter" description={letter.name}>
      <Card className="shadow-level-1">
        <CoverLetterMetaForm
          coverLetterId={letter.id}
          defaults={{
            name: letter.name,
            tags: letter.tags.join(', '),
          }}
        />
      </Card>
    </DashboardPageShell>
  )
}
