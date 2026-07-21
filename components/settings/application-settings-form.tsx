'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Select } from '@/components/ui/select'
import {
  DATE_FORMAT_OPTIONS,
  TIME_FORMAT_OPTIONS,
  timezoneOptionsFor,
} from '@/lib/datetime/formats'
import {
  useApplicationSettingsForm,
  type ApplicationSettingsFormValues,
} from '@/hooks/use-application-settings-form'

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : 'Save settings'}
    </Button>
  )
}

export function ApplicationSettingsForm({
  defaults,
  onCancel,
  onSaved,
}: {
  defaults: ApplicationSettingsFormValues
  onCancel?: () => void
  onSaved?: () => void
}) {
  const { register, errors, isSubmitting, onSubmit } = useApplicationSettingsForm(defaults, {
    onSaved,
  })
  const timezones = timezoneOptionsFor(defaults.timezone)

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField label="Timezone" error={errors.timezone?.message}>
            <Select {...register('timezone')} error={!!errors.timezone}>
              {timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField label="Date format" error={errors.dateFormat?.message}>
          <Select {...register('dateFormat')} error={!!errors.dateFormat}>
            {DATE_FORMAT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Time format" error={errors.timeFormat?.message}>
          <Select {...register('timeFormat')} error={!!errors.timeFormat}>
            {TIME_FORMAT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <p className="text-small text-neutral-500">
        These preferences apply across JobFlow — tables, detail pages, and dashboard widgets.
      </p>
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
