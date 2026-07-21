'use client'

import { Trash2 } from 'lucide-react'
import { deleteCoverLetterAction } from '@/actions/cover-letter.actions'
import { Button } from '@/components/ui/button'
import { DropdownItem } from '@/components/ui/dropdown-menu'
import { ConfirmModal } from '@/components/ui/modal'
import { useActionToast } from '@/hooks/use-action-toast'
import { useDisclosure } from '@/hooks/use-disclosure'

export function DeleteCoverLetterButton({
  id,
  name,
  redirectTo = '/cover-letters',
  variant = 'icon',
}: {
  id: string
  name: string
  redirectTo?: string
  variant?: 'icon' | 'button' | 'menu'
}) {
  const { isOpen, open, close } = useDisclosure()
  const { pending, run } = useActionToast()

  function confirm() {
    run(() => deleteCoverLetterAction(id), {
      successMessage: 'Cover letter deleted.',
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
          aria-label={`Delete ${name}`}>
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
          aria-label={`Delete ${name}`}>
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
        title="Delete cover letter?"
        description={`Soft-delete “${name}”. Applications keep their linked version reference.`}
        confirmLabel={pending ? 'Deleting…' : 'Delete'}
        onConfirm={confirm}
        danger
        busy={pending}
      />
    </>
  )
}
