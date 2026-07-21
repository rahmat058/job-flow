import { z } from 'zod'
import { dateFieldSchema, emptyToUndefined, refineDateRange } from '@/schemas/shared'

export const goalMetricValues = [
  'APPLICATIONS_PER_WEEK',
  'RECRUITER_CONTACTS_PER_WEEK',
  'NETWORKING_CONTACTS_PER_WEEK',
  'INTERVIEW_PREP_HOURS',
  'CUSTOM',
] as const

export const goalFormSchema = z
  .object({
    metric: z.enum(goalMetricValues, { message: 'Select a metric' }),
    label: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
    targetValue: z
      .string()
      .trim()
      .min(1, 'Target is required')
      .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, 'Enter a positive number'),
    periodStart: dateFieldSchema,
    periodEnd: dateFieldSchema,
  })
  .superRefine(refineDateRange)

export type GoalFormValues = z.infer<typeof goalFormSchema>
export type GoalFormInput = z.input<typeof goalFormSchema>
