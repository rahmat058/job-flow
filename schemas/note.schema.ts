import { z } from 'zod'
import { emptyToUndefined } from '@/schemas/shared'

export const noteEntityTypes = ['APPLICATION', 'COMPANY', 'CONTACT', 'INTERVIEW'] as const

export const noteFormSchema = z.object({
  entityType: z.enum(noteEntityTypes),
  applicationId: z.preprocess(emptyToUndefined, z.string().optional()),
  companyId: z.preprocess(emptyToUndefined, z.string().optional()),
  contactId: z.preprocess(emptyToUndefined, z.string().optional()),
  interviewId: z.preprocess(emptyToUndefined, z.string().optional()),
  title: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
  content: z.string().trim().min(1, 'Note content is required').max(20_000),
})

export type NoteFormValues = z.infer<typeof noteFormSchema>
