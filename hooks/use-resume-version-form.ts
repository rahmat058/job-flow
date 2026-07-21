'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { addResumeVersionAction } from '@/actions/resume.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { resumeVersionFormSchema } from '@/schemas/resume.schema'

export type ResumeVersionFormValues = {
  version: string
  content: string
  fileUrl: string
  fileName: string
  notes: string
}

export function useResumeVersionForm({
  resumeId,
  defaults,
  onSuccess,
}: {
  resumeId: string
  defaults: ResumeVersionFormValues
  onSuccess?: () => void
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ResumeVersionFormValues>({
    resolver: zodResolver(resumeVersionFormSchema) as never,
    defaultValues: defaults,
  })

  async function onSubmit(values: ResumeVersionFormValues) {
    await runAsync(() => addResumeVersionAction(resumeId, values), {
      successMessage: 'Version added.',
      onSuccess: () => {
        form.reset(defaults)
        onSuccess?.()
        router.refresh()
      },
    })
  }

  return {
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
    errors: form.formState.errors,
    register: form.register,
  }
}
