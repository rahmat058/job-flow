'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createGoalAction, updateGoalAction } from '@/actions/goal.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { goalFormSchema, type GoalFormInput } from '@/schemas/goal.schema'

export type GoalFormValues = GoalFormInput

export function useGoalForm({
  mode,
  goalId,
  defaults,
}: {
  mode: 'create' | 'edit'
  goalId?: string
  defaults: GoalFormInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<GoalFormInput>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: GoalFormInput) {
    await runAsync(() => (mode === 'create' ? createGoalAction(values) : updateGoalAction(goalId!, values)), {
      successMessage: mode === 'create' ? 'Goal created.' : 'Goal updated.',
      onSuccess: () => router.push('/goals'),
    })
  }

  return {
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
    errors: form.formState.errors,
    register: form.register,
    cancel: () => router.back(),
  }
}
