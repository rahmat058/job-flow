import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { ApplicationContactsPanel } from '@/components/applications/application-contacts-panel'
import { ActivityTimeline } from '@/components/applications/activity-timeline'
import { DeleteApplicationButton } from '@/components/applications/delete-application-button'
import { ApplicationSkillsPanel } from '@/components/skills/application-skills-panel'
import { EntityNotesPanel } from '@/components/notes/entity-notes-panel'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import {
  employmentLabel,
  formatSalaryRange,
  mapPriorityToBadge,
  mapStageToBadge,
  priorityLabel,
  remoteLabel,
} from '@/lib/applications/stage-badge'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate, formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { listApplicationContacts, listLinkableContacts } from '@/lib/services/contacts.service'
import { listNotesForEntity } from '@/lib/services/notes.service'
import { getApplicationSkillMatch, listSkillCatalog } from '@/lib/services/skills.service'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'Application · JobFlow',
}

function SnapshotBlock({ label, value }: { label: string; value: string | null }) {
  if (!value?.trim()) return null
  return (
    <div>
      <dt className="text-xsmall font-semibold text-neutral-500 uppercase">{label}</dt>
      <dd className="text-body mt-1 whitespace-pre-wrap text-neutral-700">{value}</dd>
    </div>
  )
}

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/applications')

  const { id } = await params
  const [application, prefs, linkedContacts, notes, skillMatch, catalog] = await Promise.all([
    prisma.application.findFirst({
      where: { id, userId: user.id, ...NOT_DELETED },
      include: {
        company: true,
        stage: true,
        jobSource: true,
        resumeVersion: {
          include: { resume: { select: { id: true, name: true } } },
        },
        coverLetterVersion: {
          include: { coverLetter: { select: { id: true, name: true } } },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
          include: {
            fromStage: { select: { name: true } },
            toStage: { select: { name: true } },
          },
        },
        activities: {
          orderBy: { occurredAt: 'desc' },
          take: 40,
        },
      },
    }),
    getDisplayPreferences(user.id),
    listApplicationContacts(user.id, id),
    listNotesForEntity(user.id, 'APPLICATION', id),
    getApplicationSkillMatch(user.id, id),
    listSkillCatalog(),
  ])

  if (!application || !linkedContacts || !skillMatch) notFound()

  const linkable = await listLinkableContacts(user.id, id, application.companyId)
  const salary = formatSalaryRange(application.salaryMin, application.salaryMax, application.salaryCurrency)
  const hasJdSnapshot = Boolean(
    application.jobDescription || application.requirements || application.responsibilities || application.benefits,
  )

  return (
    <DashboardPageShell
      title={application.jobTitle}
      description={
        application.company ? (
          <Link
            href={`/companies/${application.company.id}`}
            className="hover:text-primary-700 text-neutral-600 hover:underline">
            {application.company.name}
          </Link>
        ) : (
          'No company linked'
        )
      }
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/applications/${application.id}/edit`} />
          <DeleteApplicationButton id={application.id} jobTitle={application.jobTitle} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Details</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Badge status={mapStageToBadge(application.stage.slug)}>{application.stage.name}</Badge>
              <Badge status={mapPriorityToBadge(application.priority)}>
                {priorityLabel(application.priority)} priority
              </Badge>
            </div>
          </CardHeader>
          <dl className="text-body space-y-3">
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Workplace</dt>
              <dd className="font-semibold text-neutral-900">{remoteLabel(application.remoteType)}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Employment</dt>
              <dd>{employmentLabel(application.employmentType)}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Location</dt>
              <dd>{application.location ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Source</dt>
              <dd>{application.jobSource?.name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Salary</dt>
              <dd>{salary ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Applied</dt>
              <dd>{application.appliedAt ? formatUserDate(application.appliedAt, prefs) : '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Resume</dt>
              <dd>
                {application.resumeVersion ? (
                  <ButtonLink href={`/resumes/${application.resumeVersion.resume.id}`} variant="link" size="sm">
                    {application.resumeVersion.resume.name} · {application.resumeVersion.version}
                  </ButtonLink>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Cover letter</dt>
              <dd>
                {application.coverLetterVersion ? (
                  <ButtonLink
                    href={`/cover-letters/${application.coverLetterVersion.coverLetter.id}`}
                    variant="link"
                    size="sm">
                    {application.coverLetterVersion.coverLetter.name} · {application.coverLetterVersion.version}
                  </ButtonLink>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Job URL</dt>
              <dd>
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary-700 inline-flex items-center gap-1 font-semibold hover:underline">
                    Open posting
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
          {application.personalNotes ? (
            <div className="mt-4 border-t border-neutral-200 pt-4">
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Notes</dt>
              <dd className="text-body mt-1 whitespace-pre-wrap text-neutral-700">{application.personalNotes}</dd>
            </div>
          ) : (
            <p className="text-small mt-4 text-neutral-500">No personal notes yet.</p>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="shadow-level-1">
            <CardHeader>
              <CardTitle>Status history</CardTitle>
            </CardHeader>
            {application.statusHistory.length === 0 ? (
              <p className="text-body text-neutral-500">Stage changes will appear here.</p>
            ) : (
              <ul className="space-y-3">
                {application.statusHistory.map((h) => (
                  <li key={h.id} className="text-body">
                    <p className="font-semibold text-neutral-900">
                      {h.fromStage?.name ?? 'New'} → {h.toStage.name}
                    </p>
                    <p className="text-small text-neutral-500">{formatUserDateTime(h.changedAt, prefs)}</p>
                    {h.note ? <p className="text-small mt-0.5 text-neutral-600">{h.note}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <ActivityTimeline activities={application.activities} prefs={prefs} />
        </div>

        <ApplicationContactsPanel applicationId={application.id} linked={linkedContacts} linkable={linkable} />

        <ApplicationSkillsPanel
          applicationId={application.id}
          jobSkills={skillMatch.jobSkills.map((row) => ({
            id: row.id,
            kind: row.kind,
            skill: { id: row.skill.id, name: row.skill.name },
          }))}
          match={skillMatch.match}
          catalogNames={catalog.map((s) => s.name)}
        />

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Job description snapshot</CardTitle>
          </CardHeader>
          {!hasJdSnapshot ? (
            <p className="text-body text-neutral-500">
              No JD snapshot yet.{' '}
              <ButtonLink href={`/applications/${application.id}/edit`} variant="link" size="sm">
                Add from edit
              </ButtonLink>
            </p>
          ) : (
            <dl className="space-y-4">
              <SnapshotBlock label="Description" value={application.jobDescription} />
              <SnapshotBlock label="Requirements" value={application.requirements} />
              <SnapshotBlock label="Responsibilities" value={application.responsibilities} />
              <SnapshotBlock label="Benefits" value={application.benefits} />
            </dl>
          )}
        </Card>

        <div className="lg:col-span-2">
          <EntityNotesPanel
            entityType="APPLICATION"
            entityId={application.id}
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
