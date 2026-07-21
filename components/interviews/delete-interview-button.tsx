'use client'

import { Trash2 } from 'lucide-react'
import { deleteInterviewAction } from '@/actions/interview.actions'
import { Button } from '@/components/ui/button'
import { DropdownItem } from '@/components/ui/dropdown-menu'
import { ConfirmModal } from '@/components/ui/modal'
import { useActionToast } from '@/hooks/use-action-toast'
import { useDisclosure } from '@/hooks/use-disclosure'

export function DeleteInterviewButton({
  id,
  name,
  redirectTo = '/interviews',
  variant = 'icon',
}: {
  id: string
  name: string
  redirectTo?: string
  variant?: 'icon' | 'button' | 'menu'
}) {
  const { isOpen, open, close } = useDisclosure()
  const { pending, run } = useActionToast()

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
      ) : (
        <Button
          type="button"
          variant={variant === 'icon' ? 'tertiary' : 'danger'}
          size={variant === 'icon' ? 'icon' : 'md'}
          onClick={open}
          className={variant === 'icon' ? 'text-neutral-500 hover:text-error' : undefined}
          aria-label={`Delete ${name}`}>
          <Trash2 className="size-4" />
          {variant === 'button' ? 'Delete' : null}
        </Button>
      )}
      <ConfirmModal
        open={isOpen}
        onClose={close}
        title="Delete interview?"
        description={`Soft-delete “${name}”.`}
        confirmLabel={pending ? 'Deleting…' : 'Delete'}
        onConfirm={() =>
          run(() => deleteInterviewAction(id), {
            successMessage: 'Interview deleted.',
            redirectTo,
            onSuccess: close,
          })
        }
        danger
        busy={pending}
      />
    </>
  )
}
