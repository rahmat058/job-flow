import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CompanyLogo } from '@/components/companies/company-logo'
import { DeleteCompanyButton } from '@/components/companies/delete-company-button'
import { EntityNotesPanel } from '@/components/notes/entity-notes-panel'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { DetailPageActions, EditButtonLink } from '@/components/ui/detail-page-actions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { mapStageToBadge } from '@/lib/applications/stage-badge'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDateTime } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import {
  interviewResultLabel,
  interviewTypeLabel,
  mapInterviewResultToBadge,
} from '@/lib/interviews/result-badge'
import { listNotesForEntity } from '@/lib/services/notes.service'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'Company · JobFlow',
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/companies')

  const { id } = await params
  const [company, prefs, notes] = await Promise.all([
    prisma.company.findFirst({
      where: { id, userId: user.id, ...NOT_DELETED },
      include: {
        applications: {
          where: NOT_DELETED,
          orderBy: { updatedAt: 'desc' },
          include: { stage: { select: { name: true, slug: true } } },
        },
        contacts: {
          where: NOT_DELETED,
          orderBy: { fullName: 'asc' },
        },
      },
    }),
    getDisplayPreferences(user.id),
    listNotesForEntity(user.id, 'COMPANY', id),
  ])

  if (!company) notFound()

  const interviews = await prisma.interview.findMany({
    where: {
      userId: user.id,
      ...NOT_DELETED,
      application: {
        companyId: company.id,
        ...NOT_DELETED,
      },
    },
    orderBy: { scheduledAt: 'desc' },
    include: {
      application: { select: { id: true, jobTitle: true } },
    },
  })

  return (
    <DashboardPageShell
      title={company.name}
      description={company.industry ?? 'Company profile, contacts, and interview history.'}
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/companies/${company.id}/edit`} />
          <DeleteCompanyButton id={company.id} name={company.name} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <CompanyLogo name={company.name} logoUrl={company.logoUrl} size="lg" />
              Profile
            </CardTitle>
          </CardHeader>
          <dl className="space-y-3 text-body">
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">HQ</dt>
              <dd className="font-semibold text-neutral-900">{company.headquarters ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Size</dt>
              <dd>{company.size ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Website</dt>
              <dd>
                {company.website ? (
                  <a
                    href={company.website}
                    className="font-semibold text-primary-700 hover:underline"
                    target="_blank"
                    rel="noreferrer">
                    {company.website}
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Description</dt>
              <dd className="whitespace-pre-wrap text-neutral-700">
                {company.description ?? '—'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Related applications</CardTitle>
          </CardHeader>
          {company.applications.length === 0 ? (
            <p className="text-body text-neutral-500">No applications linked yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Job</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {company.applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-semibold text-neutral-900">{app.jobTitle}</TableCell>
                    <TableCell>
                      <Badge status={mapStageToBadge(app.stage.slug)}>{app.stage.name}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <ButtonLink href={`/applications/${app.id}`} variant="link" size="sm">
                        View
                      </ButtonLink>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="mt-4 text-small text-neutral-500">
            Link more roles from{' '}
            <Link href="/applications/new" className="font-semibold text-primary-700 hover:underline">
              New application
            </Link>
            .
          </p>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Contacts</CardTitle>
          </CardHeader>
          {company.contacts.length === 0 ? (
            <p className="text-body text-neutral-500">No contacts linked yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {company.contacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell className="font-semibold text-neutral-900">{contact.fullName}</TableCell>
                    <TableCell>{contact.jobTitle ?? '—'}</TableCell>
                    <TableCell className="text-right">
                      <ButtonLink href={`/contacts/${contact.id}`} variant="link" size="sm">
                        View
                      </ButtonLink>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="mt-4 text-small text-neutral-500">
            Add a person from{' '}
            <Link href="/contacts/new" className="font-semibold text-primary-700 hover:underline">
              New contact
            </Link>
            .
          </p>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Interview history</CardTitle>
          </CardHeader>
          {interviews.length === 0 ? (
            <p className="text-body text-neutral-500">
              No interviews for roles at this company yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Interview</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {interviews.map((interview) => (
                  <TableRow key={interview.id}>
                    <TableCell>
                      <p className="font-semibold text-neutral-900">{interview.title}</p>
                      <p className="text-small text-neutral-500">
                        {interviewTypeLabel(interview.type)} · {interview.application.jobTitle}
                      </p>
                    </TableCell>
                    <TableCell className="text-small text-neutral-700">
                      {formatUserDateTime(interview.scheduledAt, prefs)}
                    </TableCell>
                    <TableCell>
                      <Badge status={mapInterviewResultToBadge(interview.result)}>
                        {interviewResultLabel(interview.result)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <ButtonLink href={`/interviews/${interview.id}`} variant="link" size="sm">
                        View
                      </ButtonLink>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <div className="lg:col-span-2">
          <EntityNotesPanel
            entityType="COMPANY"
            entityId={company.id}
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
