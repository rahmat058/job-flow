'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useCoverLetterVersionForm,
  type CoverLetterVersionFormValues,
} from '@/hooks/use-cover-letter-version-form'

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Adding…' : 'Add version'}
    </Button>
  )
}

export function CoverLetterVersionForm({
  coverLetterId,
  nextVersionLabel,
}: {
  coverLetterId: string
  nextVersionLabel: string
}) {
  const defaults: CoverLetterVersionFormValues = {
    version: nextVersionLabel,
    content: '',
    notes: '',
  }
  const { register, errors, isSubmitting, onSubmit } = useCoverLetterVersionForm({
    coverLetterId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-3">
      <FormField label="Version" required error={errors.version?.message}>
        <Input {...register('version')} error={!!errors.version} />
      </FormField>
      <FormField label="Content" required error={errors.content?.message}>
        <Textarea
          {...register('content')}
          rows={10}
          error={!!errors.content}
          className="font-mono text-small"
        />
      </FormField>
      <FormField label="Notes" error={errors.notes?.message}>
        <Textarea {...register('notes')} rows={2} />
      </FormField>
      <div className="flex justify-end">
        <SubmitButton isSubmitting={isSubmitting} />
      </div>
    </GuardedForm>
  )
}
