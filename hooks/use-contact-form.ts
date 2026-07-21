'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createContactAction, updateContactAction } from '@/actions/contact.actions'
import { useActionToast } from '@/hooks/use-action-toast'
import { contactFormSchema, type ContactFormInput } from '@/schemas/contact.schema'

export type ContactFormValues = ContactFormInput

export function useContactForm({
  mode,
  contactId,
  defaults,
}: {
  mode: 'create' | 'edit'
  contactId?: string
  defaults: ContactFormInput
}) {
  const router = useRouter()
  const { runAsync } = useActionToast()
  const form = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: defaults,
  })

  async function onSubmit(values: ContactFormInput) {
    await runAsync(() => (mode === 'create' ? createContactAction(values) : updateContactAction(contactId!, values)), {
      successMessage: mode === 'create' ? 'Contact created.' : 'Contact updated.',
      onSuccess: (result) => {
        const id =
          result.data && typeof result.data === 'object' && 'id' in result.data
            ? String((result.data as { id: string }).id)
            : undefined
        router.push(id ? `/contacts/${id}` : '/contacts')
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
