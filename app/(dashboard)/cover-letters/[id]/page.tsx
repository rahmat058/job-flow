import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { CoverLetterVersionForm } from '@/components/cover-letters/cover-letter-version-form'
import { DeleteCoverLetterButton } from '@/components/cover-letters/delete-cover-letter-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { getCoverLetter } from '@/lib/services/cover-letters.service'

export const metadata: Metadata = { title: 'Cover letter · JobFlow' }

function nextVersionLabel(versions: { version: string }[]) {
  const nums = versions
    .map((v) => {
      const m = /^v?(\d+)$/i.exec(v.version.trim())
      return m ? Number(m[1]) : null
    })
    .filter((n): n is number => n != null)
  const max = nums.length ? Math.max(...nums) : versions.length
  return `v${max + 1}`
}

export default async function CoverLetterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/cover-letters')

  const { id } = await params
  const [letter, prefs] = await Promise.all([
    getCoverLetter(user.id, id),
    getDisplayPreferences(user.id),
  ])
  if (!letter) notFound()

  return (
    <DashboardPageShell
      title={letter.name}
      description="Cover letter versions linked to applications"
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/cover-letters/${letter.id}/edit`} />
          <DeleteCoverLetterButton id={letter.id} name={letter.name} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <dl className="space-y-3 text-body">
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Tags</dt>
              <dd className="mt-1 flex flex-wrap gap-1">
                {letter.tags.length === 0
                  ? '—'
                  : letter.tags.map((tag) => (
                      <Badge key={tag} status="industry">
                        {tag}
                      </Badge>
                    ))}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Versions</dt>
              <dd>{letter.versions.length}</dd>
            </div>
          </dl>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Add version</CardTitle>
          </CardHeader>
          <CoverLetterVersionForm
            coverLetterId={letter.id}
            nextVersionLabel={nextVersionLabel(letter.versions)}
          />
        </Card>

        <Card className="shadow-level-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Version history</CardTitle>
          </CardHeader>
          {letter.versions.length === 0 ? (
            <p className="text-body text-neutral-500">No versions yet.</p>
          ) : (
            <ul className="space-y-4">
              {letter.versions.map((version) => (
                <li
                  key={version.id}
                  className="rounded-md border border-neutral-200 bg-neutral-50/80 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status="interview">{version.version}</Badge>
                    <span className="text-small text-neutral-500">
                      {formatUserDateTime(version.createdAt, prefs)}
                    </span>
                    {version._count.applications > 0 ? (
                      <span className="text-xsmall rounded-md bg-primary-100 px-2 py-0.5 font-semibold text-primary-700">
                        {version._count.applications} application
                        {version._count.applications === 1 ? '' : 's'}
                      </span>
                    ) : null}
                  </div>
                  {version.notes ? (
                    <p className="mt-2 text-small text-neutral-600">{version.notes}</p>
                  ) : null}
                  <pre className="mt-3 max-h-64 overflow-auto rounded-md border border-neutral-200 bg-white p-3 font-mono text-xsmall whitespace-pre-wrap text-neutral-700">
                    {version.content}
                  </pre>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </DashboardPageShell>
  )
}
