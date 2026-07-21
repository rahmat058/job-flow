'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Link2, Unlink } from 'lucide-react'
import {
  linkApplicationContactAction,
  unlinkApplicationContactAction,
} from '@/actions/contact.actions'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useActionToast } from '@/hooks/use-action-toast'

type LinkedContact = {
  id: string
  roleNote: string | null
  contact: {
    id: string
    fullName: string
    jobTitle: string | null
    email: string | null
    contactType: string
    company: { id: string; name: string } | null
  }
}

type LinkableContact = {
  id: string
  fullName: string
  jobTitle: string | null
  contactType: string
}

function labelContactType(type: string) {
  return type
    .toLowerCase()
    .split('_')
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ')
}

export function ApplicationContactsPanel({
  applicationId,
  linked,
  linkable,
}: {
  applicationId: string
  linked: LinkedContact[]
  linkable: LinkableContact[]
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const [contactId, setContactId] = useState('')
  const [roleNote, setRoleNote] = useState('')

  async function onLink(e: React.FormEvent) {
    e.preventDefault()
    if (!contactId) return
    await runAsync(() => linkApplicationContactAction(applicationId, { contactId, roleNote }), {
      successMessage: 'Contact linked.',
      onSuccess: () => {
        setContactId('')
        setRoleNote('')
        router.refresh()
      },
    })
  }

  function onUnlink(id: string) {
    runAsync(() => unlinkApplicationContactAction(applicationId, id), {
      successMessage: 'Contact unlinked.',
      onSuccess: () => router.refresh(),
    })
  }

  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>Contacts</CardTitle>
      </CardHeader>

      {linked.length === 0 ? (
        <p className="text-body mb-4 text-neutral-500">No contacts linked to this application yet.</p>
      ) : (
        <Table className="mb-4">
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>Role note</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {linked.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <p className="font-semibold text-neutral-900">{row.contact.fullName}</p>
                  <p className="text-small text-neutral-500">
                    {labelContactType(row.contact.contactType)}
                    {row.contact.jobTitle ? ` · ${row.contact.jobTitle}` : ''}
                  </p>
                </TableCell>
                <TableCell>{row.roleNote ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <ButtonLink href={`/contacts/${row.contact.id}`} variant="link" size="sm">
                      View
                    </ButtonLink>
                    <Button
                      type="button"
                      variant="tertiary"
                      size="icon"
                      disabled={pending}
                      onClick={() => onUnlink(row.contact.id)}
                      aria-label={`Unlink ${row.contact.fullName}`}
                      className="text-neutral-500 hover:text-error">
                      <Unlink className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <form onSubmit={onLink} className="space-y-3 rounded-md border border-neutral-200 bg-neutral-50/80 p-3">
        <p className="text-small font-semibold text-neutral-800">Link a contact</p>
        {linkable.length === 0 ? (
          <p className="text-small text-neutral-500">
            No more contacts available
            {linked.length > 0 ? ' to link' : ''}.{' '}
            <ButtonLink href="/contacts/new" variant="link" size="sm">
              Add a contact
            </ButtonLink>
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Contact" required>
                <Select
                  value={contactId}
                  onChange={(e) => setContactId(e.target.value)}
                  required>
                  <option value="">Select contact</option>
                  {linkable.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName}
                      {c.jobTitle ? ` · ${c.jobTitle}` : ''}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Role note">
                <Input
                  value={roleNote}
                  onChange={(e) => setRoleNote(e.target.value)}
                  placeholder="e.g. Recruiter for this role"
                />
              </FormField>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={pending || !contactId}>
                <Link2 className="size-3.5" aria-hidden />
                {pending ? 'Linking…' : 'Link contact'}
              </Button>
            </div>
          </>
        )}
      </form>
    </Card>
  )
}
