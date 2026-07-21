import { z } from 'zod'
import {
  dateTimeLocalFieldSchema,
  emptyToUndefined,
  optionalDateTimeLocalFieldSchema,
  requiredSelectEnum,
  requiredUrlSchema,
} from '@/schemas/shared'

export const interviewTypeValues = [
  'RECRUITER_SCREENING',
  'HR',
  'TECHNICAL',
  'CODING',
  'SYSTEM_DESIGN',
  'BEHAVIORAL',
  'HIRING_MANAGER',
  'FINAL',
  'OTHER',
] as const

export const interviewResultValues = ['PENDING', 'PASSED', 'FAILED', 'CANCELLED', 'NO_SHOW'] as const

export const interviewFormSchema = z
  .object({
    title: z.string().trim().min(2, 'Interview title is required').max(240),
    type: requiredSelectEnum(interviewTypeValues, 'Select an interview type'),
    scheduledAt: dateTimeLocalFieldSchema,
    endsAt: optionalDateTimeLocalFieldSchema,
    timezone: z.string().trim().min(1, 'Timezone is required').max(100),
    meetingUrl: requiredUrlSchema,
    location: z.string().trim().min(2, 'Location is required').max(240),
    preparationNotes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
    interviewNotes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
    result: requiredSelectEnum(interviewResultValues, 'Select a result'),
    applicationId: z.string().trim().min(1, 'Choose an application'),
    checklistResearchCompany: z.boolean(),
    checklistReviewJd: z.boolean(),
    checklistPrepareIntroduction: z.boolean(),
    checklistReviewCv: z.boolean(),
    checklistPracticeBehavioral: z.boolean(),
    checklistPrepareQuestions: z.boolean(),
  })
  .refine((data) => !data.endsAt || new Date(data.endsAt) >= new Date(data.scheduledAt), {
    message: 'End time must be after the scheduled time',
    path: ['endsAt'],
  })

export type InterviewFormValues = z.infer<typeof interviewFormSchema>
export type InterviewFormInput = z.input<typeof interviewFormSchema>
