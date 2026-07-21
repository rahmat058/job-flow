'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useContactForm, type ContactFormValues } from '@/hooks/use-contact-form'
import { contactTypeValues } from '@/schemas/contact.schema'

const contactTypeLabels: Record<(typeof contactTypeValues)[number], string> = {
  RECRUITER: 'Recruiter',
  HR: 'HR',
  HIRING_MANAGER: 'Hiring manager',
  INTERVIEWER: 'Interviewer',
  EMPLOYEE: 'Employee',
  REFERRAL: 'Referral',
  OTHER: 'Other',
}

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create contact' : 'Save changes'}
    </Button>
  )
}

export function ContactForm({
  mode,
  contactId,
  defaults,
  companies,
}: {
  mode: 'create' | 'edit'
  contactId?: string
  defaults: ContactFormValues
  companies: { id: string; name: string }[]
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useContactForm({
    mode,
    contactId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Full name"
          required
          error={errors.fullName?.message}
          className="sm:col-span-2"
        >
          <Input {...register('fullName')} placeholder="Jordan Lee" error={!!errors.fullName} />
        </FormField>
        <FormField label="Job title" required error={errors.jobTitle?.message}>
          <Input
            {...register('jobTitle')}
            placeholder="Senior recruiter"
            error={!!errors.jobTitle}
          />
        </FormField>
        <FormField label="Contact type" required error={errors.contactType?.message}>
          <Select {...register('contactType')} error={!!errors.contactType}>
            {contactTypeValues.map((type) => (
              <option key={type} value={type}>
                {contactTypeLabels[type]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Company" required error={errors.companyId?.message}>
          <Select {...register('companyId')} error={!!errors.companyId}>
            <option value="">Select company</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Email" required error={errors.email?.message}>
          <Input
            {...register('email')}
            type="email"
            placeholder="jordan@example.com"
            error={!!errors.email}
          />
        </FormField>
        <FormField label="Phone" required error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="+1 555 0100" error={!!errors.phone} />
        </FormField>
        <FormField label="LinkedIn" required error={errors.linkedInUrl?.message}>
          <Input {...register('linkedInUrl')} placeholder="https://" error={!!errors.linkedInUrl} />
        </FormField>
      </div>
      <FormField label="Notes" error={errors.notes?.message}>
        <Textarea {...register('notes')} rows={4} />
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
