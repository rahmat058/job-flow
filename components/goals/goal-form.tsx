'use client'

import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useGoalForm, type GoalFormValues } from '@/hooks/use-goal-form'
import { goalMetricValues } from '@/schemas/goal.schema'
import { goalMetricLabel } from '@/lib/goals/labels'

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create goal' : 'Save changes'}
    </Button>
  )
}

export function GoalForm({
  mode,
  goalId,
  defaults,
}: {
  mode: 'create' | 'edit'
  goalId?: string
  defaults: GoalFormValues
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useGoalForm({
    mode,
    goalId,
    defaults,
  })

  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Metric" required error={errors.metric?.message}>
          <Select {...register('metric')} error={!!errors.metric}>
            {goalMetricValues.map((metric) => (
              <option key={metric} value={metric}>
                {goalMetricLabel(metric)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Label" error={errors.label?.message}>
          <Input {...register('label')} placeholder="Optional custom label" />
        </FormField>
        <FormField label="Target" required error={errors.targetValue?.message}>
          <Input {...register('targetValue')} placeholder="10" error={!!errors.targetValue} />
        </FormField>
        <FormField label="Period start" required error={errors.periodStart?.message}>
          <Input type="date" {...register('periodStart')} error={!!errors.periodStart} />
        </FormField>
        <FormField label="Period end" required error={errors.periodEnd?.message}>
          <Input type="date" {...register('periodEnd')} error={!!errors.periodEnd} />
        </FormField>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="cancel" onClick={cancel}>
          Cancel
        </Button>
        <SubmitButton isSubmitting={isSubmitting} mode={mode} />
      </div>
    </GuardedForm>
  )
}
