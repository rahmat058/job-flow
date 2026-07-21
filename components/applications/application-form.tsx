'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { useApplicationForm, type ApplicationFormValues } from '@/hooks/use-application-form'

export type ApplicationFormOptions = {
  stages: { id: string; name: string }[]
  companies: { id: string; name: string }[]
  sources: { id: string; name: string }[]
  resumeVersions: { id: string; label: string }[]
  coverLetterVersions: { id: string; label: string }[]
}

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create application' : 'Save changes'}
    </Button>
  )
}

export function ApplicationForm({
  mode,
  applicationId,
  defaults,
  options,
}: {
  mode: 'create' | 'edit'
  applicationId?: string
  defaults: ApplicationFormValues
  options: ApplicationFormOptions
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useApplicationForm({
    mode,
    applicationId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Job title" required error={errors.jobTitle?.message}>
          <Input {...register('jobTitle')} placeholder="Senior Engineer" error={!!errors.jobTitle} />
        </FormField>
        <FormField label="Company" required error={errors.companyId?.message}>
          <Select {...register('companyId')} error={!!errors.companyId}>
            <option value="">Select company</option>
            {options.companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Pipeline stage" required error={errors.stageId?.message}>
          <Select {...register('stageId')} error={!!errors.stageId}>
            {options.stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Job source" required error={errors.jobSourceId?.message}>
          <Select {...register('jobSourceId')} error={!!errors.jobSourceId}>
            <option value="">Select source</option>
            {options.sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Location" required error={errors.location?.message}>
          <Input {...register('location')} placeholder="Berlin" error={!!errors.location} />
        </FormField>
        <FormField label="Remote type" required error={errors.remoteType?.message}>
          <Select {...register('remoteType')} error={!!errors.remoteType}>
            <option value="">Select remote type</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">On-site</option>
          </Select>
        </FormField>
        <FormField label="Employment type" required error={errors.employmentType?.message}>
          <Select {...register('employmentType')} error={!!errors.employmentType}>
            <option value="">Select employment type</option>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="FREELANCE">Freelance</option>
          </Select>
        </FormField>
        <FormField label="Priority" required error={errors.priority?.message}>
          <Select {...register('priority')} error={!!errors.priority}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </Select>
        </FormField>
        <FormField label="Job URL" required error={errors.jobUrl?.message}>
          <Input {...register('jobUrl')} placeholder="https://" error={!!errors.jobUrl} />
        </FormField>
        <FormField label="Applied date" required error={errors.appliedAt?.message}>
          <Input type="date" {...register('appliedAt')} error={!!errors.appliedAt} />
        </FormField>
        <FormField label="Salary min" error={errors.salaryMin?.message}>
          <Input {...register('salaryMin')} placeholder="80000" error={!!errors.salaryMin} />
        </FormField>
        <FormField label="Salary max" error={errors.salaryMax?.message}>
          <Input {...register('salaryMax')} placeholder="110000" error={!!errors.salaryMax} />
        </FormField>
        <FormField label="Salary currency" error={errors.salaryCurrency?.message}>
          <Input
            {...register('salaryCurrency')}
            placeholder="USD"
            maxLength={3}
            error={!!errors.salaryCurrency}
          />
        </FormField>
        <FormField label="Closing date" error={errors.closingDate?.message}>
          <Input type="date" {...register('closingDate')} error={!!errors.closingDate} />
        </FormField>
        <FormField label="Resume version" error={errors.resumeVersionId?.message}>
          <Select {...register('resumeVersionId')} error={!!errors.resumeVersionId}>
            <option value="">None</option>
            {options.resumeVersions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Cover letter version" error={errors.coverLetterVersionId?.message}>
          <Select {...register('coverLetterVersionId')} error={!!errors.coverLetterVersionId}>
            <option value="">None</option>
            {options.coverLetterVersions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="space-y-4 border-t border-neutral-200 pt-4">
        <div>
          <h3 className="text-body font-semibold text-neutral-900">Job description snapshot</h3>
          <p className="text-small text-neutral-500">
            Capture the posting so you can compare roles later without the listing disappearing.
          </p>
        </div>
        <FormField label="Job description" error={errors.jobDescription?.message}>
          <Textarea
            {...register('jobDescription')}
            rows={5}
            placeholder="Paste the full job description…"
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Requirements" error={errors.requirements?.message}>
            <Textarea {...register('requirements')} rows={4} placeholder="Must-haves…" />
          </FormField>
          <FormField label="Responsibilities" error={errors.responsibilities?.message}>
            <Textarea {...register('responsibilities')} rows={4} placeholder="Day-to-day…" />
          </FormField>
          <FormField label="Benefits" error={errors.benefits?.message}>
            <Textarea {...register('benefits')} rows={4} placeholder="Perks, equity…" />
          </FormField>
        </div>
      </div>

      <FormField label="Notes" error={errors.personalNotes?.message}>
        <Textarea {...register('personalNotes')} rows={4} placeholder="Personal notes…" />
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
