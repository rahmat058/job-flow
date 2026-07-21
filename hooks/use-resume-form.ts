'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createResumeAction, updateResumeAction } from '@/actions/resume.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { resumeFormSchema, resumeMetaSchema, type ResumeFormInput } from '@/schemas/resume.schema'

export type ResumeCreateFormValues = ResumeFormInput

export type ResumeMetaFormValues = {
  name: string
  targetRole: string
  notes: string
}

export function useResumeCreateForm(defaults: ResumeFormInput) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ResumeFormInput>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: ResumeFormInput) {
    await runAsync(() => createResumeAction(values), {
      successMessage: 'Resume created.',
      onSuccess: (result) => {
        const id =
          result.data && typeof result.data === 'object' && 'id' in result.data
            ? String((result.data as { id: string }).id)
            : undefined
        router.push(id ? `/resumes/${id}` : '/resumes')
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

export function useResumeMetaForm({ resumeId, defaults }: { resumeId: string; defaults: ResumeMetaFormValues }) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ResumeMetaFormValues>({
    resolver: zodResolver(resumeMetaSchema) as never,
    defaultValues: defaults,
  })

  async function onSubmit(values: ResumeMetaFormValues) {
    await runAsync(() => updateResumeAction(resumeId, values), {
      successMessage: 'Resume updated.',
      onSuccess: () => router.push(`/resumes/${resumeId}`),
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
