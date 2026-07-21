import { z } from 'zod'
import {
  dateFieldSchema,
  emptyToUndefined,
  optionalDateTimeLocalFieldSchema,
  requiredSelectEnum,
} from '@/schemas/shared'
import { applicationPriorityValues } from '@/schemas/application.schema'

export const taskStatusValues = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const

export const taskFormSchema = z.object({
  title: z.string().trim().min(2, 'Task title is required').max(240),
  description: z.string().trim().min(2, 'Description is required').max(5000),
  dueDate: dateFieldSchema.min(1, 'Due date is required'),
  reminderAt: optionalDateTimeLocalFieldSchema,
  priority: requiredSelectEnum(applicationPriorityValues, 'Select a priority'),
  status: requiredSelectEnum(taskStatusValues, 'Select a status'),
  applicationId: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
})

export const taskFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(taskStatusValues).optional(),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>
export type TaskFormInput = z.input<typeof taskFormSchema>
