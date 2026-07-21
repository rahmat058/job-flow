'use client'

import { useCompanyForm, type CompanyFormValues } from '@/hooks/use-company-form'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create company' : 'Save changes'}
    </Button>
  )
}

export function CompanyForm({
  mode,
  companyId,
  defaults,
}: {
  mode: 'create' | 'edit'
  companyId?: string
  defaults: CompanyFormValues
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useCompanyForm({
    mode,
    companyId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Company name"
          required
          error={errors.name?.message}
          className="block space-y-1.5 sm:col-span-2"
        >
          <Input {...register('name')} placeholder="Acme Labs" error={!!errors.name} />
        </FormField>
        <FormField label="Industry" required error={errors.industry?.message}>
          <Input {...register('industry')} placeholder="Software" error={!!errors.industry} />
        </FormField>
        <FormField label="Company size" required error={errors.size?.message}>
          <Input {...register('size')} placeholder="51–200" error={!!errors.size} />
        </FormField>
        <FormField label="Headquarters" required error={errors.headquarters?.message}>
          <Input
            {...register('headquarters')}
            placeholder="Berlin"
            error={!!errors.headquarters}
          />
        </FormField>
        <FormField label="Website" required error={errors.website?.message}>
          <Input {...register('website')} placeholder="https://" error={!!errors.website} />
        </FormField>
        <FormField label="LinkedIn" required error={errors.linkedInUrl?.message}>
          <Input {...register('linkedInUrl')} placeholder="https://" error={!!errors.linkedInUrl} />
        </FormField>
        <FormField label="Careers page" error={errors.careersPage?.message}>
          <Input {...register('careersPage')} placeholder="https://" error={!!errors.careersPage} />
        </FormField>
      </div>
      <FormField label="Description" error={errors.description?.message}>
        <Textarea {...register('description')} rows={3} />
      </FormField>
      <FormField label="Notes" error={errors.notes?.message}>
        <Textarea {...register('notes')} rows={3} />
      </FormField>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} mode={mode} />
      </div>
    </GuardedForm>
  )
}
