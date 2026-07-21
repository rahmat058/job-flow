'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useCoverLetterCreateForm,
  useCoverLetterMetaForm,
  type CoverLetterCreateFormValues,
  type CoverLetterMetaFormValues,
} from '@/hooks/use-cover-letter-form'

function SubmitButton({ isSubmitting, label }: { isSubmitting: boolean; label: string }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : label}
    </Button>
  )
}

export function CoverLetterCreateForm({ defaults }: { defaults: CoverLetterCreateFormValues }) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useCoverLetterCreateForm(defaults)

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" required error={errors.name?.message} className="sm:col-span-2">
          <Input {...register('name')} placeholder="Product roles template" error={!!errors.name} />
        </FormField>
        <FormField label="Tags" error={errors.tags?.message}>
          <Input {...register('tags')} placeholder="product, startup, remote" />
          <p className="text-xsmall mt-1 text-neutral-500">Comma-separated</p>
        </FormField>
        <FormField label="Initial version" required error={errors.version?.message}>
          <Input {...register('version')} placeholder="v1" error={!!errors.version} />
        </FormField>
      </div>
      <FormField label="Content" required error={errors.content?.message}>
        <Textarea
          {...register('content')}
          rows={12}
          placeholder="Dear hiring team…"
          error={!!errors.content}
          className="font-mono text-small"
        />
      </FormField>
      <FormField label="Version notes" error={errors.versionNotes?.message}>
        <Textarea {...register('versionNotes')} rows={2} />
      </FormField>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} label="Create cover letter" />
      </div>
    </GuardedForm>
  )
}

export function CoverLetterMetaForm({
  coverLetterId,
  defaults,
}: {
  coverLetterId: string
  defaults: CoverLetterMetaFormValues
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useCoverLetterMetaForm({
    coverLetterId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <FormField label="Name" required error={errors.name?.message}>
        <Input {...register('name')} error={!!errors.name} />
      </FormField>
      <FormField label="Tags" error={errors.tags?.message}>
        <Input {...register('tags')} placeholder="product, startup" />
        <p className="text-xsmall mt-1 text-neutral-500">Comma-separated</p>
      </FormField>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} label="Save changes" />
      </div>
    </GuardedForm>
  )
}
