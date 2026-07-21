'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createCoverLetterAction, updateCoverLetterAction } from '@/actions/cover-letter.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import {
  coverLetterFormSchema,
  coverLetterMetaSchema,
  type CoverLetterFormInput,
  type CoverLetterMetaInput,
} from '@/schemas/cover-letter.schema'

export type CoverLetterCreateFormValues = CoverLetterFormInput
export type CoverLetterMetaFormValues = CoverLetterMetaInput

export function useCoverLetterCreateForm(defaults: CoverLetterFormInput) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<CoverLetterFormInput>({
    resolver: zodResolver(coverLetterFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: CoverLetterFormInput) {
    await runAsync(() => createCoverLetterAction(values), {
      successMessage: 'Cover letter created.',
      onSuccess: (result) => {
        const id =
          result.data && typeof result.data === 'object' && 'id' in result.data
            ? String((result.data as { id: string }).id)
            : undefined
        router.push(id ? `/cover-letters/${id}` : '/cover-letters')
      },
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

export function useCoverLetterMetaForm({
  coverLetterId,
  defaults,
}: {
  coverLetterId: string
  defaults: CoverLetterMetaInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<CoverLetterMetaInput>({
    resolver: zodResolver(coverLetterMetaSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: CoverLetterMetaInput) {
    await runAsync(() => updateCoverLetterAction(coverLetterId, values), {
      successMessage: 'Cover letter updated.',
      onSuccess: () => router.push(`/cover-letters/${coverLetterId}`),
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
