import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { FileText } from 'lucide-react'
import { DeleteResumeButton } from '@/components/resumes/delete-resume-button'
import { ResumeVersionForm } from '@/components/resumes/resume-version-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { getResume } from '@/lib/services/resumes.service'

export const metadata: Metadata = { title: 'Resume · JobFlow' }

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

export default async function ResumeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/resumes')

  const { id } = await params
  const [resume, prefs] = await Promise.all([
    getResume(user.id, id),
    getDisplayPreferences(user.id),
  ])
  if (!resume) notFound()

  return (
    <DashboardPageShell
      title={resume.name}
      description={resume.targetRole ?? 'Resume versions for your applications'}
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/resumes/${resume.id}/edit`} />
          <DeleteResumeButton id={resume.id} name={resume.name} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <dl className="space-y-3 text-body">
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Target role</dt>
              <dd>{resume.targetRole ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Notes</dt>
              <dd className="whitespace-pre-wrap text-neutral-700">{resume.notes ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Versions</dt>
              <dd>{resume.versions.length}</dd>
            </div>
          </dl>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Add version</CardTitle>
          </CardHeader>
          <ResumeVersionForm
            resumeId={resume.id}
            nextVersionLabel={nextVersionLabel(resume.versions)}
          />
        </Card>

        <Card className="shadow-level-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Version history</CardTitle>
          </CardHeader>
          {resume.versions.length === 0 ? (
            <p className="text-body text-neutral-500">No versions yet.</p>
          ) : (
            <ul className="space-y-4">
              {resume.versions.map((version) => (
                <li
                  key={version.id}
                  className="rounded-md border border-neutral-200 bg-neutral-50/80 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status="applied">{version.version}</Badge>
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
                  {version.fileUrl ? (
                    <a
                      href={version.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-700 mt-2 inline-flex items-center gap-1.5 text-small font-semibold hover:underline">
                      <FileText className="size-3.5" aria-hidden />
                      {version.fileName ?? 'Open file'}
                    </a>
                  ) : version.fileName ? (
                    <p className="mt-2 text-small text-neutral-600">{version.fileName}</p>
                  ) : null}
                  {version.notes ? (
                    <p className="mt-2 text-small text-neutral-600">{version.notes}</p>
                  ) : null}
                  {version.content ? (
                    <pre className="mt-3 max-h-48 overflow-auto rounded-md border border-neutral-200 bg-white p-3 font-mono text-xsmall whitespace-pre-wrap text-neutral-700">
                      {version.content}
                    </pre>
                  ) : (
                    <p className="mt-2 text-small text-neutral-500">No text content stored.</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </DashboardPageShell>
  )
}
