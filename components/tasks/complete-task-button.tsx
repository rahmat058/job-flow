'use client'

import { Check, RotateCcw } from 'lucide-react'
import { completeTaskAction, reopenTaskAction } from '@/actions/task.actions'
import { Button } from '@/components/ui/button'
import { DropdownItem } from '@/components/ui/dropdown-menu'
import { useActionToast } from '@/hooks/use-action-toast'

export function CompleteTaskButton({
  id,
  completed,
  variant = 'icon',
}: {
  id: string
  completed: boolean
  variant?: 'icon' | 'button' | 'menu'
}) {
  const { pending, run } = useActionToast()
  const label = completed ? 'Reopen task' : 'Complete task'

  function handleClick() {
    run(() => (completed ? reopenTaskAction(id) : completeTaskAction(id)), {
      successMessage: completed ? 'Task reopened.' : 'Task completed.',
    })
  }

  if (variant === 'menu') {
    return (
      <DropdownItem onClick={handleClick} disabled={pending} aria-label={label}>
        {completed ? (
          <RotateCcw className="size-4 text-neutral-500" aria-hidden />
        ) : (
          <Check className="size-4 text-neutral-500" aria-hidden />
        )}
        {label}
      </DropdownItem>
    )
  }

  return (
    <Button
      type="button"
      variant={variant === 'icon' ? 'tertiary' : 'secondary'}
      size={variant === 'icon' ? 'icon' : 'md'}
      onClick={handleClick}
      disabled={pending}
      className={variant === 'icon' ? 'text-neutral-500 hover:text-primary-700' : undefined}
      aria-label={label}>
      {completed ? <RotateCcw className="size-4" /> : <Check className="size-4" />}
      {variant === 'button' ? label : null}
    </Button>
  )
}
