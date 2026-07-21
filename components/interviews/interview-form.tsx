'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { type ApplicationOption } from '@/components/tasks/task-form'
import { useInterviewForm, type InterviewFormValues } from '@/hooks/use-interview-form'

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Schedule interview' : 'Save changes'}
    </Button>
  )
}

export function InterviewForm({
  mode,
  interviewId,
  defaults,
  applications,
}: {
  mode: 'create' | 'edit'
  interviewId?: string
  defaults: InterviewFormValues
  applications: ApplicationOption[]
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useInterviewForm({
    mode,
    interviewId,
    defaults,
  })
  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Interview title"
          required
          error={errors.title?.message}
          className="sm:col-span-2"
        >
          <Input {...register('title')} error={!!errors.title} placeholder="Technical interview" />
        </FormField>
        <FormField label="Application" required error={errors.applicationId?.message}>
          <Select {...register('applicationId')} error={!!errors.applicationId}>
            <option value="">Choose an application</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Type" required error={errors.type?.message}>
          <Select {...register('type')} error={!!errors.type}>
            <option value="RECRUITER_SCREENING">Recruiter screening</option>
            <option value="HR">HR</option>
            <option value="TECHNICAL">Technical</option>
            <option value="CODING">Coding</option>
            <option value="SYSTEM_DESIGN">System design</option>
            <option value="BEHAVIORAL">Behavioral</option>
            <option value="HIRING_MANAGER">Hiring manager</option>
            <option value="FINAL">Final</option>
            <option value="OTHER">Other</option>
          </Select>
        </FormField>
        <FormField label="Scheduled at" required error={errors.scheduledAt?.message}>
          <Input type="datetime-local" {...register('scheduledAt')} error={!!errors.scheduledAt} />
        </FormField>
        <FormField label="Ends at" error={errors.endsAt?.message}>
          <Input type="datetime-local" {...register('endsAt')} error={!!errors.endsAt} />
        </FormField>
        <FormField label="Timezone" required error={errors.timezone?.message}>
          <Input {...register('timezone')} placeholder="UTC" error={!!errors.timezone} />
        </FormField>
        <FormField label="Result" required error={errors.result?.message}>
          <Select {...register('result')} error={!!errors.result}>
            <option value="PENDING">Pending</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="NO_SHOW">No show</option>
          </Select>
        </FormField>
        <FormField label="Meeting URL" required error={errors.meetingUrl?.message}>
          <Input {...register('meetingUrl')} placeholder="https://" error={!!errors.meetingUrl} />
        </FormField>
        <FormField label="Location" required error={errors.location?.message}>
          <Input
            {...register('location')}
            placeholder="Video call or office"
            error={!!errors.location}
          />
        </FormField>
      </div>
      <FormField label="Preparation notes" error={errors.preparationNotes?.message}>
        <Textarea {...register('preparationNotes')} rows={3} />
      </FormField>
      <FormField label="Interview notes" error={errors.interviewNotes?.message}>
        <Textarea {...register('interviewNotes')} rows={3} />
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-body font-semibold text-neutral-900">Preparation checklist</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <Checkbox label="Research company" {...register('checklistResearchCompany')} />
          <Checkbox label="Review job description" {...register('checklistReviewJd')} />
          <Checkbox label="Prepare introduction" {...register('checklistPrepareIntroduction')} />
          <Checkbox label="Review CV" {...register('checklistReviewCv')} />
          <Checkbox label="Practice behavioral questions" {...register('checklistPracticeBehavioral')} />
          <Checkbox label="Prepare questions" {...register('checklistPrepareQuestions')} />
        </div>
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} mode={mode} />
      </div>
    </GuardedForm>
  )
}
