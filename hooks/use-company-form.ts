'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createCompanyAction, updateCompanyAction } from '@/actions/company.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { companyFormSchema, type CompanyFormInput } from '@/schemas/company.schema'

export type CompanyFormValues = CompanyFormInput

export function useCompanyForm({
  mode,
  companyId,
  defaults,
}: {
  mode: 'create' | 'edit'
  companyId?: string
  defaults: CompanyFormInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<CompanyFormInput>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: CompanyFormInput) {
    await runAsync(() => (mode === 'create' ? createCompanyAction(values) : updateCompanyAction(companyId!, values)), {
      successMessage: mode === 'create' ? 'Company created.' : 'Company updated.',
      onSuccess: (result) => {
        const id =
          result.data && typeof result.data === 'object' && 'id' in result.data
            ? String((result.data as { id: string }).id)
            : undefined
        router.push(id ? `/companies/${id}` : '/companies')
      },
    })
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
