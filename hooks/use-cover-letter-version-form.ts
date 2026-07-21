'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { addCoverLetterVersionAction } from '@/actions/cover-letter.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { coverLetterVersionFormSchema } from '@/schemas/cover-letter.schema'

export type CoverLetterVersionFormValues = {
  version: string
  content: string
  notes: string
}

export function useCoverLetterVersionForm({
  coverLetterId,
  defaults,
  onSuccess,
}: {
  coverLetterId: string
  defaults: CoverLetterVersionFormValues
  onSuccess?: () => void
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<CoverLetterVersionFormValues>({
    resolver: zodResolver(coverLetterVersionFormSchema) as never,
    defaultValues: defaults,
  })

  async function onSubmit(values: CoverLetterVersionFormValues) {
    await runAsync(() => addCoverLetterVersionAction(coverLetterId, values), {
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
