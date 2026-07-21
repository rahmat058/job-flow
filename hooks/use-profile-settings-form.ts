'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { updateProfileSettingsAction } from '@/actions/settings.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { profileSettingsFormSchema, type ProfileSettingsFormFields } from '@/schemas/settings.schema'

export type ProfileSettingsFormValues = ProfileSettingsFormFields

export function useProfileSettingsForm(defaults: ProfileSettingsFormFields, options?: { onSaved?: () => void }) {
  const { runAsync } = useActionToast()
  const form = useForm<ProfileSettingsFormFields>({
    resolver: zodResolver(profileSettingsFormSchema) as never,
    defaultValues: defaults,
  })

  async function onSubmit(values: ProfileSettingsFormFields) {
    await runAsync(() => updateProfileSettingsAction(values), {
      successMessage: 'Profile updated.',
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
