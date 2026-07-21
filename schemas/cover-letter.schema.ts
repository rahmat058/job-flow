import { z } from 'zod'
import { emptyToUndefined, parseTags } from '@/schemas/shared'

export const coverLetterFormSchema = z.object({
  name: z.string().trim().min(2, 'Cover letter name is required').max(160),
  tags: z.preprocess(parseTags, z.array(z.string().max(40)).max(20)),
  version: z.string().trim().min(1, 'Version label is required').max(40),
  content: z.string().trim().min(20, 'Cover letter content is required').max(100_000),
  versionNotes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type CoverLetterFormValues = z.infer<typeof coverLetterFormSchema>
export type CoverLetterFormInput = z.input<typeof coverLetterFormSchema>

export const coverLetterMetaSchema = z.object({
  name: z.string().trim().min(2, 'Cover letter name is required').max(160),
  tags: z.preprocess(parseTags, z.array(z.string().max(40)).max(20)),
})

export type CoverLetterMetaValues = z.infer<typeof coverLetterMetaSchema>
export type CoverLetterMetaInput = z.input<typeof coverLetterMetaSchema>

export const coverLetterVersionFormSchema = z.object({
  version: z.string().trim().min(1, 'Version label is required').max(40),
  content: z.string().trim().min(20, 'Cover letter content is required').max(100_000),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type CoverLetterVersionFormValues = z.infer<typeof coverLetterVersionFormSchema>
