'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { addUserSkillAction } from '@/actions/skill.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { skillProficiencyValues, userSkillFormSchema, type UserSkillFormInput } from '@/schemas/skill.schema'

export type { UserSkillFormInput }

export function useUserSkillForm() {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<UserSkillFormInput>({
    resolver: zodResolver(userSkillFormSchema),
    defaultValues: {
      skillName: '',
      proficiency: 'INTERMEDIATE',
      yearsUsed: '',
    },
  })

  async function onSubmit(values: UserSkillFormInput) {
    await runAsync(() => addUserSkillAction(values), {
      successMessage: 'Skill added.',
      onSuccess: () => {
        form.reset({
          skillName: '',
          proficiency: 'INTERMEDIATE',
          yearsUsed: '',
        })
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
    proficiencyValues: skillProficiencyValues,
  }
}
