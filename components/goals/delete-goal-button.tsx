'use client'

import { Trash2 } from 'lucide-react'
import { deleteGoalAction } from '@/actions/goal.actions'
import { Button } from '@/components/ui/button'
import { ConfirmModal } from '@/components/ui/modal'
import { useActionToast } from '@/hooks/use-action-toast'
import { useDisclosure } from '@/hooks/use-disclosure'

export function DeleteGoalButton({ id, name }: { id: string; name: string }) {
  const { isOpen, open, close } = useDisclosure()
  const { pending, run } = useActionToast()

  function confirm() {
    run(() => deleteGoalAction(id), {
      successMessage: 'Goal deleted.',
      redirectTo: '/goals',
      onSuccess: close,
    })
  }

  return (
    <>
      <Button
        type="button"
        variant="tertiary"
        size="icon"
        onClick={open}
        className="text-neutral-500 hover:text-error"
        aria-label={`Delete ${name}`}>
        <Trash2 className="size-4" />
      </Button>
      <ConfirmModal
        open={isOpen}
        onClose={close}
        title="Delete goal?"
        description={`Remove “${name}” from your weekly targets.`}
        confirmLabel={pending ? 'Deleting…' : 'Delete'}
        onConfirm={confirm}
        danger
        busy={pending}
      />
    </>
  )
}
