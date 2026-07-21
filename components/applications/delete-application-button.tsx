'use client'

import { Trash2 } from 'lucide-react'
import { deleteApplicationAction } from '@/actions/application.actions'
import { Button } from '@/components/ui/button'
import { DropdownItem } from '@/components/ui/dropdown-menu'
import { ConfirmModal } from '@/components/ui/modal'
import { useActionToast } from '@/hooks/use-action-toast'
import { useDisclosure } from '@/hooks/use-disclosure'

export function DeleteApplicationButton({
  id,
  jobTitle,
  redirectTo = '/applications',
  variant = 'icon',
}: {
  id: string
  jobTitle: string
  redirectTo?: string
  variant?: 'icon' | 'button' | 'menu'
}) {
  const { isOpen, open, close } = useDisclosure()
  const { pending, run } = useActionToast()

  function confirm() {
    run(() => deleteApplicationAction(id), {
      successMessage: 'Application deleted.',
      redirectTo,
      onSuccess: close,
    })
  }

  return (
    <>
      {variant === 'menu' ? (
        <DropdownItem
          onClick={open}
          className="text-error hover:bg-[#FEE2E2] hover:text-error"
          aria-label={`Delete ${jobTitle}`}>
          <Trash2 className="size-4" aria-hidden />
          Delete
        </DropdownItem>
      ) : variant === 'icon' ? (
        <Button
          type="button"
          variant="tertiary"
          size="icon"
          onClick={open}
          className="text-neutral-500 hover:text-error"
          aria-label={`Delete ${jobTitle}`}>
          <Trash2 className="size-4" />
        </Button>
      ) : (
        <Button type="button" variant="danger" size="md" onClick={open}>
          <Trash2 className="size-4" aria-hidden />
          Delete
        </Button>
      )}
      <ConfirmModal
        open={isOpen}
        onClose={close}
        title="Delete application?"
        description={`Soft-delete “${jobTitle}”. Related history is kept for audit.`}
        confirmLabel={pending ? 'Deleting…' : 'Delete'}
        onConfirm={confirm}
        danger
        busy={pending}
      />
    </>
  )
}
