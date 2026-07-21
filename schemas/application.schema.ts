import { z } from 'zod'
import {
  currencyCodeSchema,
  dateFieldSchema,
  emptyToUndefined,
  optionalDateFieldSchema,
  refineSalaryRange,
  requiredSelectEnum,
  requiredUrlSchema,
} from '@/schemas/shared'

export const remoteTypeValues = ['REMOTE', 'HYBRID', 'ONSITE'] as const
export const employmentTypeValues = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'] as const
export const applicationPriorityValues = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const

export const applicationFormSchema = z
  .object({
    jobTitle: z.string().trim().min(2, 'Job title is required').max(160),
    companyId: z.string().trim().min(1, 'Select a company'),
    stageId: z.string().trim().min(1, 'Stage is required'),
    jobSourceId: z.string().trim().min(1, 'Select a job source'),
    jobUrl: requiredUrlSchema,
    location: z.string().trim().min(2, 'Location is required').max(120),
    remoteType: requiredSelectEnum(remoteTypeValues, 'Select a remote type'),
    employmentType: requiredSelectEnum(employmentTypeValues, 'Select an employment type'),
    salaryMin: z.string().optional(),
    salaryMax: z.string().optional(),
    salaryCurrency: currencyCodeSchema,
    appliedAt: dateFieldSchema.min(1, 'Applied date is required'),
    closingDate: optionalDateFieldSchema,
    priority: z.enum(applicationPriorityValues, { message: 'Select a priority' }),
    resumeVersionId: z.preprocess(emptyToUndefined, z.string().optional()),
    coverLetterVersionId: z.preprocess(emptyToUndefined, z.string().optional()),
    jobDescription: z.preprocess(emptyToUndefined, z.string().max(50_000).optional()),
    requirements: z.preprocess(emptyToUndefined, z.string().max(20_000).optional()),
    responsibilities: z.preprocess(emptyToUndefined, z.string().max(20_000).optional()),
    benefits: z.preprocess(emptyToUndefined, z.string().max(20_000).optional()),
    personalNotes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
  })
  .superRefine((data, ctx) => refineSalaryRange(data, ctx))

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>
export type ApplicationFormInput = z.input<typeof applicationFormSchema>

export const applicationFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
  stageId: z.string().trim().optional(),
  priority: z.enum(applicationPriorityValues).optional(),
  companyId: z.string().trim().optional(),
  jobSourceId: z.string().trim().optional(),
  remoteType: z.enum(remoteTypeValues).optional(),
  employmentType: z.enum(employmentTypeValues).optional(),
  location: z.string().trim().max(120).optional(),
  appliedFrom: dateFieldSchema.optional(),
  appliedTo: dateFieldSchema.optional(),
  salaryMin: z.string().regex(/^\d+$/).optional(),
  skill: z.string().trim().max(80).optional(),
  resumeId: z.string().trim().optional(),
})

export type ApplicationFilterInput = z.infer<typeof applicationFilterSchema>

export const moveApplicationStageSchema = z.object({
  applicationId: z.string().trim().min(1),
  toStageId: z.string().trim().min(1),
  note: z.string().trim().max(500).optional(),
})
