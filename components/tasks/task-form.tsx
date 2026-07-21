'use client'

import { useTaskForm, type TaskFormValues } from '@/hooks/use-task-form'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { GuardedForm, useArmFormSubmit } from '@/components/ui/guarded-form'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export type ApplicationOption = { id: string; label: string }

function SubmitButton({ isSubmitting, mode }: { isSubmitting: boolean; mode: 'create' | 'edit' }) {
  const armSubmit = useArmFormSubmit()
  return (
    <Button type="submit" disabled={isSubmitting} onClick={armSubmit} onPointerDown={armSubmit}>
      {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create task' : 'Save changes'}
    </Button>
  )
}

export function TaskForm({
  mode,
  taskId,
  defaults,
  applications,
}: {
  mode: 'create' | 'edit'
  taskId?: string
  defaults: TaskFormValues
  applications: ApplicationOption[]
}) {
  const { register, errors, isSubmitting, onSubmit, cancel } = useTaskForm({ mode, taskId, defaults })
  return (
    <GuardedForm onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Task title" required error={errors.title?.message} className="sm:col-span-2">
          <Input {...register('title')} error={!!errors.title} placeholder="Send a follow-up" />
        </FormField>
        <FormField label="Related application" error={errors.applicationId?.message}>
          <Select {...register('applicationId')} error={!!errors.applicationId}>
            <option value="">No related application</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.label}
              </option>
            ))}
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
        <FormField label="Due date" required error={errors.dueDate?.message}>
          <Input type="date" {...register('dueDate')} error={!!errors.dueDate} />
        </FormField>
        <FormField label="Reminder" error={errors.reminderAt?.message}>
          <Input type="datetime-local" {...register('reminderAt')} error={!!errors.reminderAt} />
        </FormField>
        <FormField label="Status" required error={errors.status?.message}>
          <Select {...register('status')} error={!!errors.status}>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </FormField>
      </div>
      <FormField label="Description" required error={errors.description?.message}>
        <Textarea {...register('description')} rows={4} />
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
