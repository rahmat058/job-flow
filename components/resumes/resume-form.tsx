'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useResumeCreateForm,
  useResumeMetaForm,
  type ResumeCreateFormValues,
  type ResumeMetaFormValues,
} from '@/hooks/use-resume-form'

function SubmitButton({ isSubmitting, label }: { isSubmitting: boolean; label: string }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : label}
    </Button>
  )
}

export function ResumeCreateForm({ defaults }: { defaults: ResumeCreateFormValues }) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useResumeCreateForm(defaults)

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Resume name" required error={errors.name?.message} className="sm:col-span-2">
          <Input {...register('name')} placeholder="Frontend general" error={!!errors.name} />
        </FormField>
        <FormField label="Target role" error={errors.targetRole?.message}>
          <Input {...register('targetRole')} placeholder="Senior Frontend Engineer" />
        </FormField>
        <FormField label="Initial version" required error={errors.version?.message}>
          <Input {...register('version')} placeholder="v1" error={!!errors.version} />
        </FormField>
        <FormField label="File URL (optional)" error={errors.fileUrl?.message}>
          <Input {...register('fileUrl')} placeholder="https://…" error={!!errors.fileUrl} />
        </FormField>
        <FormField label="File name" error={errors.fileName?.message}>
          <Input {...register('fileName')} placeholder="resume-frontend.pdf" />
        </FormField>
      </div>
      <FormField label="Resume text" error={errors.content?.message}>
        <Textarea
          {...register('content')}
          rows={10}
          placeholder="Paste resume content for tracking and future AI assist…"
          className="font-mono text-small"
        />
      </FormField>
      <FormField label="Version notes" error={errors.versionNotes?.message}>
        <Textarea {...register('versionNotes')} rows={2} placeholder="What changed in this version?" />
      </FormField>
      <FormField label="Library notes" error={errors.notes?.message}>
        <Textarea {...register('notes')} rows={2} />
      </FormField>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} label="Create resume" />
      </div>
    </GuardedForm>
  )
}

export function ResumeMetaForm({
  resumeId,
  defaults,
}: {
  resumeId: string
  defaults: ResumeMetaFormValues
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useResumeMetaForm({
    resumeId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <FormField label="Resume name" required error={errors.name?.message}>
        <Input {...register('name')} error={!!errors.name} />
      </FormField>
      <FormField label="Target role" error={errors.targetRole?.message}>
        <Input {...register('targetRole')} />
      </FormField>
      <FormField label="Notes" error={errors.notes?.message}>
        <Textarea {...register('notes')} rows={4} />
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
