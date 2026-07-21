'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { createNoteAction, deleteNoteAction } from '@/actions/note.actions'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Markdown } from '@/components/ui/markdown'
import { Textarea } from '@/components/ui/textarea'
import { useActionToast } from '@/hooks/use-action-toast'

type NoteDTO = {
  id: string
  title: string | null
  content: string
  updatedAt: string
}

export function EntityNotesPanel({
  entityType,
  entityId,
  notes,
}: {
  entityType: 'APPLICATION' | 'COMPANY' | 'CONTACT' | 'INTERVIEW'
  entityId: string
  notes: NoteDTO[]
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    await runAsync(
      () =>
        createNoteAction({
          entityType,
          applicationId: entityType === 'APPLICATION' ? entityId : undefined,
          companyId: entityType === 'COMPANY' ? entityId : undefined,
          contactId: entityType === 'CONTACT' ? entityId : undefined,
          interviewId: entityType === 'INTERVIEW' ? entityId : undefined,
          title,
          content,
        }),
      {
        successMessage: 'Note saved.',
        onSuccess: () => {
          setTitle('')
          setContent('')
          router.refresh()
        },
      },
    )
  }

  function onDelete(id: string) {
    void runAsync(() => deleteNoteAction(id), {
      successMessage: 'Note deleted.',
      onSuccess: () => router.refresh(),
    })
  }

  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>Notes</CardTitle>
      </CardHeader>

      {notes.length === 0 ? (
        <p className="text-body mb-4 text-neutral-500">
          No notes yet. Markdown supported — lists, checklists, code, and links.
        </p>
      ) : (
        <ul className="mb-4 space-y-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="rounded-md border border-neutral-200 bg-neutral-50/80 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {note.title ? (
                    <p className="font-semibold text-neutral-900">{note.title}</p>
                  ) : null}
                  <Markdown content={note.content} className="mt-1 text-small" />
                </div>
                <Button
                  type="button"
                  variant="tertiary"
                  size="icon"
                  disabled={pending}
                  aria-label="Delete note"
                  className="text-neutral-400 hover:text-error"
                  onClick={() => onDelete(note.id)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onCreate} className="space-y-3 border-t border-neutral-200 pt-3">
        <FormField label="Title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional" />
        </FormField>
        <FormField label="Note" required>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            required
            placeholder={'Supports **bold**, lists, `- [ ]` checklists, `code`, and [links](https://…).'}
          />
        </FormField>
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={pending || !content.trim()}>
            {pending ? 'Saving…' : 'Add note'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
