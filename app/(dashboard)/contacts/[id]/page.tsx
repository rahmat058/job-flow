import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { DeleteContactButton } from '@/components/contacts/delete-contact-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { EntityNotesPanel } from '@/components/notes/entity-notes-panel'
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
import { getContact } from '@/lib/services/contacts.service'
import { listNotesForEntity } from '@/lib/services/notes.service'

export const metadata: Metadata = { title: 'Contact · JobFlow' }

function labelContactType(type: string) {
  return type
    .toLowerCase()
    .split('_')
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ')
}

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/contacts')

  const { id } = await params
  const [contact, notes] = await Promise.all([
    getContact(user.id, id),
    listNotesForEntity(user.id, 'CONTACT', id),
  ])
  if (!contact) notFound()

  return (
    <DashboardPageShell
      title={contact.fullName}
      description={contact.jobTitle ?? labelContactType(contact.contactType)}
      actions={
        <DetailPageActions>
          <EditButtonLink href={`/contacts/${contact.id}/edit`} />
          <DeleteContactButton id={contact.id} name={contact.fullName} variant="button" />
        </DetailPageActions>
      }>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Contact details</CardTitle>
          </CardHeader>
          <dl className="space-y-3 text-body">
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Type</dt>
              <dd>{labelContactType(contact.contactType)}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Company</dt>
              <dd>
                {contact.company ? (
                  <ButtonLink href={`/companies/${contact.company.id}`} variant="link" size="sm">
                    {contact.company.name}
                  </ButtonLink>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Email</dt>
              <dd>{contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Phone</dt>
              <dd>{contact.phone ? <a href={`tel:${contact.phone}`}>{contact.phone}</a> : '—'}</dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">LinkedIn</dt>
              <dd>
                {contact.linkedInUrl ? (
                  <a
                    href={contact.linkedInUrl}
                    className="font-semibold text-primary-700 hover:underline"
                    target="_blank"
                    rel="noreferrer">
                    View profile
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Notes</dt>
              <dd className="whitespace-pre-wrap text-neutral-700">{contact.notes ?? '—'}</dd>
            </div>
          </dl>
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Linked applications</CardTitle>
          </CardHeader>
          {contact.applications.length === 0 ? (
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
                {contact.applications.map(({ application }) => (
                  <TableRow key={application.id}>
                    <TableCell>
                      <p className="font-semibold text-neutral-900">{application.jobTitle}</p>
                      <p className="text-small text-neutral-500">{application.company?.name ?? '—'}</p>
                    </TableCell>
                    <TableCell>
                      <Badge status={mapStageToBadge(application.stage.slug)}>{application.stage.name}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <ButtonLink href={`/applications/${application.id}`} variant="link" size="sm">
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
            entityType="CONTACT"
            entityId={contact.id}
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
