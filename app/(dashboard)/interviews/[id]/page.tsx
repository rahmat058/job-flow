import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { requireSessionUser } from '@/lib/auth'
import { notFound, redirect } from 'next/navigation'
import { ExternalLink, MapPin, Video } from 'lucide-react'
import { formatUserDateTimeLong } from '@/lib/datetime/formats'
import { getInterview } from '@/lib/services/interviews.service'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import { DeleteInterviewButton } from '@/components/interviews/delete-interview-button'
import { EntityNotesPanel } from '@/components/notes/entity-notes-panel'
import { interviewResultLabel, interviewTypeLabel, mapInterviewResultToBadge } from '@/lib/interviews/result-badge'
import { listNotesForEntity } from '@/lib/services/notes.service'

export const metadata: Metadata = { title: 'Interview · JobFlow' }

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xsmall font-semibold text-neutral-500 uppercase">{label}</dt>
      <dd className="text-body mt-0.5 text-neutral-900">{children}</dd>
    </div>
  )
}

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="text-body flex items-center gap-2 text-neutral-800">
      <span
        className={
          done
            ? 'bg-primary-100 text-xsmall text-primary-700 inline-flex size-4 items-center justify-center rounded-full font-bold'
            : 'bg-surface inline-flex size-4 rounded-full border border-neutral-300'
        }
        aria-hidden>
        {done ? '✓' : null}
      </span>
      <span className={done ? 'text-neutral-700' : 'text-neutral-500'}>{label}</span>
    </li>
  )
}

export default async function InterviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/interviews')

  const { id } = await params
  const [interview, prefs, notes] = await Promise.all([
    getInterview(user.id, id),
    getDisplayPreferences(user.id),
    listNotesForEntity(user.id, 'INTERVIEW', id),
  ])
  if (!interview) notFound()

  const companyName = interview.application.company?.name ?? 'Unknown company'
  const meetingHref = interview.meetingUrl?.trim() || null
  const locationText = interview.location?.trim() || null

  const checklist = [
    { done: interview.checklistResearchCompany, label: 'Research company' },
    { done: interview.checklistReviewJd, label: 'Review job description' },
    { done: interview.checklistPrepareIntroduction, label: 'Prepare introduction' },
    { done: interview.checklistReviewCv, label: 'Review CV' },
    { done: interview.checklistPracticeBehavioral, label: 'Practice behavioral answers' },
    { done: interview.checklistPrepareQuestions, label: 'Prepare questions to ask' },
  ]
  const checklistDone = checklist.filter((item) => item.done).length

  return (
    <DashboardPageShell
      title={interview.title}
      description={
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            href={`/applications/${interview.applicationId}`}
            className="hover:text-primary-700 font-semibold text-neutral-700 hover:underline">
            {interview.application.jobTitle}
          </Link>
          <span className="text-neutral-400" aria-hidden>
            ·
          </span>
          <span>{companyName}</span>
        </span>
      }
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/interviews/${interview.id}/edit`} />
          <DeleteInterviewButton id={interview.id} name={interview.title} variant="button" />
        </DetailPageActions>
      }>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge status={mapInterviewResultToBadge(interview.result)}>{interviewResultLabel(interview.result)}</Badge>
        <span className="text-xsmall inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-semibold text-neutral-700">
          {interviewTypeLabel(interview.type)}
        </span>
        {interview.timezone ? <span className="text-small text-neutral-500">{interview.timezone}</span> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
          </CardHeader>
          <dl className="space-y-4">
            <DetailField label="When">
              <span className="font-semibold">{formatUserDateTimeLong(interview.scheduledAt, prefs)}</span>
            </DetailField>
            <DetailField label="Ends">
              {interview.endsAt ? formatUserDateTimeLong(interview.endsAt, prefs) : '—'}
            </DetailField>
            <DetailField label="Meeting link">
              {meetingHref ? (
                <a
                  href={meetingHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary-700 inline-flex items-center gap-1.5 font-semibold hover:underline">
                  <Video className="size-4 shrink-0" aria-hidden />
                  Join meeting
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                </a>
              ) : (
                '—'
              )}
            </DetailField>
            <DetailField label="Location">
              {locationText ? (
                <span className="inline-flex items-start gap-1.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                  {locationText}
                </span>
              ) : (
                '—'
              )}
            </DetailField>
            <DetailField label="Result">
              <Badge status={mapInterviewResultToBadge(interview.result)}>
                {interviewResultLabel(interview.result)}
              </Badge>
            </DetailField>
          </dl>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Preparation checklist</CardTitle>
            <p className="text-small text-neutral-500">
              {checklistDone} of {checklist.length} complete
            </p>
          </CardHeader>
          <ul className="space-y-2.5">
            {checklist.map((item) => (
              <ChecklistItem key={item.label} done={item.done} label={item.label} />
            ))}
          </ul>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Preparation notes</CardTitle>
          </CardHeader>
          <p className="text-body whitespace-pre-wrap text-neutral-700">
            {interview.preparationNotes?.trim() || 'No preparation notes yet.'}
          </p>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Interview notes</CardTitle>
          </CardHeader>
          <p className="text-body whitespace-pre-wrap text-neutral-700">
            {interview.interviewNotes?.trim() || 'No interview notes yet.'}
          </p>
        </Card>

        <div className="lg:col-span-2">
          <EntityNotesPanel
            entityType="INTERVIEW"
            entityId={interview.id}
            notes={notes.map((n) => ({
              id: n.id,
              title: n.title,
              content: n.content,
              updatedAt: n.updatedAt.toISOString(),
            }))}
          />
        </div>
      </div>
    </DashboardPageShell>
  )
}
