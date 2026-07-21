'use client'

import { useState } from 'react'
import { deleteAccountAction } from '@/actions/settings.actions'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { useActionToast } from '@/hooks/use-action-toast'

export function DeleteAccountPanel() {
  const { pending, runAsync } = useActionToast()
  const [confirmation, setConfirmation] = useState('')
  const [open, setOpen] = useState(false)

  async function onDelete(e: React.FormEvent) {
    e.preventDefault()
    await runAsync(() => deleteAccountAction({ confirmation }), {
      successMessage: 'Account deleted.',
      redirectTo: '/login',
    })
  }

  return (
    <Card className="border-error/30 shadow-level-1">
      <CardHeader>
        <CardTitle className="text-error">Danger zone</CardTitle>
      </CardHeader>
      <p className="text-body mb-4 text-neutral-600">
        Soft-delete your JobFlow account. You will be signed out immediately. This cannot be undone
        from the product UI.
      </p>
      {!open ? (
        <Button type="button" variant="cancel" size="sm" onClick={() => setOpen(true)}>
          Delete account…
        </Button>
      ) : (
        <form onSubmit={onDelete} className="space-y-3">
          <FormField label='Type DELETE to confirm'>
            <Input
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />
          </FormField>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              disabled={pending}
              onClick={() => {
                setOpen(false)
                setConfirmation('')
              }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="cancel"
              size="sm"
              disabled={pending || confirmation !== 'DELETE'}>
              {pending ? 'Deleting…' : 'Permanently delete'}
            </Button>
          </div>
        </form>
      )}
    </Card>
  )
}
