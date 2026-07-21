'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createTaskAction, updateTaskAction } from '@/actions/task.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { taskFormSchema, type TaskFormInput } from '@/schemas/task.schema'

export type TaskFormValues = TaskFormInput

export function useTaskForm({
  mode,
  taskId,
  defaults,
}: {
  mode: 'create' | 'edit'
  taskId?: string
  defaults: TaskFormInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: TaskFormInput) {
    await runAsync(() => (mode === 'create' ? createTaskAction(values) : updateTaskAction(taskId!, values)), {
      successMessage: mode === 'create' ? 'Task created.' : 'Task updated.',
      onSuccess: (result) => {
        const id =
          result.data && typeof result.data === 'object' && 'id' in result.data
            ? String((result.data as { id: string }).id)
            : undefined
        router.push(id ? `/tasks/${id}` : '/tasks')
      },
    })
  }

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
    errors: form.formState.errors,
    register: form.register,
    cancel: () => router.back(),
  }
}
