'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { addApplicationSkillAction } from '@/actions/skill.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import {
  applicationSkillFormSchema,
  applicationSkillKindValues,
  type ApplicationSkillFormInput,
} from '@/schemas/skill.schema'

export type { ApplicationSkillFormInput }

export function useApplicationSkillForm(applicationId: string) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ApplicationSkillFormInput>({
    resolver: zodResolver(applicationSkillFormSchema),
    defaultValues: {
      skillName: '',
      kind: 'REQUIRED',
    },
  })

  async function onSubmit(values: ApplicationSkillFormInput) {
    await runAsync(() => addApplicationSkillAction(applicationId, values), {
      successMessage: 'Job skill added.',
      onSuccess: () => {
        form.reset({ skillName: '', kind: 'REQUIRED' })
        router.refresh()
      },
    })
  }

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
    errors: form.formState.errors,
    register: form.register,
    kindValues: applicationSkillKindValues,
  }
}
