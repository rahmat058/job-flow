'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createApplicationAction, updateApplicationAction } from '@/actions/application.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { applicationFormSchema, type ApplicationFormInput } from '@/schemas/application.schema'

/** String form state for application create/edit (includes empty select placeholders). */
export type ApplicationFormValues = {
  jobTitle: string
  companyId: string
  stageId: string
  jobSourceId: string
  jobUrl: string
  location: string
  remoteType: string
  employmentType: string
  salaryMin: string
  salaryMax: string
  salaryCurrency: string
  appliedAt: string
  closingDate: string
  priority: string
  resumeVersionId: string
  coverLetterVersionId: string
  jobDescription: string
  requirements: string
  responsibilities: string
  benefits: string
  personalNotes: string
}

export function useApplicationForm({
  mode,
  applicationId,
  defaults,
}: {
  mode: 'create' | 'edit'
  applicationId?: string
  defaults: ApplicationFormValues
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema) as never,
    defaultValues: defaults,
  })

  async function onSubmit(values: ApplicationFormValues) {
    await runAsync(
      () => (mode === 'create' ? createApplicationAction(values) : updateApplicationAction(applicationId!, values)),
      {
        successMessage: mode === 'create' ? 'Application created.' : 'Application updated.',
        onSuccess: (result) => {
          const id =
            result.data && typeof result.data === 'object' && 'id' in result.data
              ? String((result.data as { id: string }).id)
              : undefined
          router.push(id ? `/applications/${id}` : '/applications')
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

// Re-export parsed output type for services
export type { ApplicationFormInput }
