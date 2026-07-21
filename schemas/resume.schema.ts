import { z } from 'zod'
import { emptyToUndefined, optionalUrlSchema } from '@/schemas/shared'

export const resumeFormSchema = z.object({
  name: z.string().trim().min(2, 'Resume name is required').max(160),
  targetRole: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
  version: z.string().trim().min(1, 'Version label is required').max(40),
  content: z.preprocess(emptyToUndefined, z.string().max(100_000).optional()),
  fileUrl: optionalUrlSchema,
  fileName: z.preprocess(emptyToUndefined, z.string().max(240).optional()),
  versionNotes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type ResumeFormValues = z.infer<typeof resumeFormSchema>
export type ResumeFormInput = z.input<typeof resumeFormSchema>

export const resumeMetaSchema = z.object({
  name: z.string().trim().min(2, 'Resume name is required').max(160),
  targetRole: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type ResumeMetaValues = z.infer<typeof resumeMetaSchema>

export const resumeVersionFormSchema = z.object({
  version: z.string().trim().min(1, 'Version label is required').max(40),
  content: z.preprocess(emptyToUndefined, z.string().max(100_000).optional()),
  fileUrl: optionalUrlSchema,
  fileName: z.preprocess(emptyToUndefined, z.string().max(240).optional()),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type ResumeVersionFormValues = z.infer<typeof resumeVersionFormSchema>
