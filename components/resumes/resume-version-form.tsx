'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useResumeVersionForm,
  type ResumeVersionFormValues,
} from '@/hooks/use-resume-version-form'

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Adding…' : 'Add version'}
    </Button>
  )
}

export function ResumeVersionForm({
  resumeId,
  nextVersionLabel,
}: {
  resumeId: string
  nextVersionLabel: string
}) {
  const defaults: ResumeVersionFormValues = {
    version: nextVersionLabel,
    content: '',
    fileUrl: '',
    fileName: '',
    notes: '',
  }
  const { register, errors, isSubmitting, onSubmit } = useResumeVersionForm({
    resumeId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Version" required error={errors.version?.message}>
          <Input {...register('version')} error={!!errors.version} />
        </FormField>
        <FormField label="File name" error={errors.fileName?.message}>
          <Input {...register('fileName')} placeholder="resume-v2.pdf" />
        </FormField>
        <FormField label="File URL" error={errors.fileUrl?.message} className="sm:col-span-2">
          <Input {...register('fileUrl')} placeholder="https://…" error={!!errors.fileUrl} />
        </FormField>
      </div>
      <FormField label="Content" error={errors.content?.message}>
        <Textarea {...register('content')} rows={8} className="font-mono text-small" />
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
