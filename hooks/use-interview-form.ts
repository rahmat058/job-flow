'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createInterviewAction, updateInterviewAction } from '@/actions/interview.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { interviewFormSchema, type InterviewFormInput } from '@/schemas/interview.schema'

export type InterviewFormValues = InterviewFormInput

export function useInterviewForm({
  mode,
  interviewId,
  defaults,
}: {
  mode: 'create' | 'edit'
  interviewId?: string
  defaults: InterviewFormInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<InterviewFormInput>({
    resolver: zodResolver(interviewFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: InterviewFormInput) {
    await runAsync(
      () => (mode === 'create' ? createInterviewAction(values) : updateInterviewAction(interviewId!, values)),
      {
        successMessage: mode === 'create' ? 'Interview scheduled.' : 'Interview updated.',
        onSuccess: (result) => {
          const id =
            result.data && typeof result.data === 'object' && 'id' in result.data
              ? String((result.data as { id: string }).id)
              : undefined
          router.push(id ? `/interviews/${id}` : '/interviews')
        },
      },
    )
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
