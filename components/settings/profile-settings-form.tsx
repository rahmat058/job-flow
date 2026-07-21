'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { useProfileSettingsForm, type ProfileSettingsFormValues } from '@/hooks/use-profile-settings-form'

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : 'Save profile'}
    </Button>
  )
}

export function ProfileSettingsForm({
  defaults,
  onCancel,
  onSaved,
}: {
  defaults: ProfileSettingsFormValues
  onCancel?: () => void
  onSaved?: () => void
}) {
  const { register, errors, isSubmitting, onSubmit } = useProfileSettingsForm(defaults, {
    onSaved,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" error={errors.name?.message}>
          <Input {...register('name')} error={!!errors.name} />
        </FormField>
        <FormField label="Email">
          <Input {...register('email')} type="email" disabled />
        </FormField>
        <FormField label="Avatar URL" error={errors.image?.message} className="block space-y-1.5 sm:col-span-2">
          <Input {...register('image')} placeholder="https://… (image URL)" error={!!errors.image} />
        </FormField>
        <FormField label="Professional title">
          <Input {...register('professionalTitle')} placeholder="Full-stack developer" />
        </FormField>
        <FormField label="Current location">
          <Input {...register('currentLocation')} placeholder="Berlin, Germany" />
        </FormField>
        <FormField label="Preferred locations" error={errors.preferredLocations?.message}>
          <Input {...register('preferredLocations')} placeholder="Berlin, Remote EU, London (comma-separated)" />
        </FormField>
        <FormField label="Remote preference" error={errors.remotePreference?.message}>
          <Select {...register('remotePreference')} error={!!errors.remotePreference}>
            <option value="">Not set</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">On-site</option>
            <option value="FLEXIBLE">Flexible</option>
          </Select>
        </FormField>
        <FormField label="Preferred employment" error={errors.preferredEmploymentType?.message}>
          <Select {...register('preferredEmploymentType')} error={!!errors.preferredEmploymentType}>
            <option value="">Not set</option>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="FREELANCE">Freelance</option>
          </Select>
        </FormField>
        <FormField label="Target roles" error={errors.targetRoles?.message} className="block space-y-1.5 sm:col-span-2">
          <Input {...register('targetRoles')} placeholder="Frontend engineer, Full-stack developer (comma-separated)" />
        </FormField>
        <FormField label="Primary technologies" error={errors.primaryTechnologies?.message} className="block space-y-1.5 sm:col-span-2">
          <Input {...register('primaryTechnologies')} placeholder="TypeScript, React, Next.js (comma-separated)" />
        </FormField>
        <FormField label="Years of experience" error={errors.yearsOfExperience?.message}>
          <Input
            {...register('yearsOfExperience')}
            inputMode="numeric"
            placeholder="5"
            error={!!errors.yearsOfExperience}
          />
        </FormField>
        <FormField label="LinkedIn" error={errors.linkedInUrl?.message}>
          <Input {...register('linkedInUrl')} placeholder="https://" error={!!errors.linkedInUrl} />
        </FormField>
        <FormField label="Portfolio" error={errors.portfolioUrl?.message}>
          <Input {...register('portfolioUrl')} placeholder="https://" error={!!errors.portfolioUrl} />
        </FormField>
        <FormField label="GitHub" error={errors.githubUrl?.message}>
          <Input {...register('githubUrl')} placeholder="https://" error={!!errors.githubUrl} />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Expected salary minimum" error={errors.expectedSalaryMin?.message}>
          <Input
            {...register('expectedSalaryMin')}
            inputMode="numeric"
            placeholder="80000"
            error={!!errors.expectedSalaryMin}
          />
        </FormField>
        <FormField label="Expected salary maximum" error={errors.expectedSalaryMax?.message}>
          <Input
            {...register('expectedSalaryMax')}
            inputMode="numeric"
            placeholder="110000"
            error={!!errors.expectedSalaryMax}
          />
        </FormField>
        <FormField label="Currency" error={errors.expectedSalaryCurrency?.message}>
          <Input
            {...register('expectedSalaryCurrency')}
            placeholder="USD"
            maxLength={3}
            error={!!errors.expectedSalaryCurrency}
          />
        </FormField>
      </div>
      <FormField label="Bio">
        <Textarea {...register('bio')} rows={5} placeholder="A short professional introduction." />
      </FormField>
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="cancel" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        ) : null}
        <SubmitButton isSubmitting={isSubmitting} />
      </div>
    </GuardedForm>
  )
}
