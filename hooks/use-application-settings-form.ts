'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { updateApplicationSettingsAction } from '@/actions/settings.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import type { DateFormat, TimeFormat } from '@/lib/datetime/formats'
import { applicationSettingsSchema } from '@/schemas/settings.schema'

export type ApplicationSettingsFormValues = {
  timezone: string
  dateFormat: DateFormat
  timeFormat: TimeFormat
}

export function useApplicationSettingsForm(
  defaults: ApplicationSettingsFormValues,
  options?: { onSaved?: () => void },
) {
  const { runAsync } = useActionToast()
  const form = useForm<ApplicationSettingsFormValues>({
    resolver: zodResolver(applicationSettingsSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: ApplicationSettingsFormValues) {
    await runAsync(() => updateApplicationSettingsAction(values), {
      successMessage: 'Application settings updated.',
      onSuccess: () => options?.onSaved?.(),
    })
  }

  return {
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
    errors: form.formState.errors,
    register: form.register,
  }
}
