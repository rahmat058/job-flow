import { z } from 'zod'
import { emptyToUndefined, optionalUrlSchema, requiredUrlSchema } from '@/schemas/shared'

export const companyFormSchema = z.object({
  name: z.string().trim().min(2, 'Company name is required').max(160),
  industry: z.string().trim().min(2, 'Industry is required').max(120),
  size: z.string().trim().min(1, 'Company size is required').max(80),
  headquarters: z.string().trim().min(2, 'Headquarters is required').max(160),
  website: requiredUrlSchema,
  linkedInUrl: requiredUrlSchema,
  careersPage: optionalUrlSchema,
  description: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type CompanyFormValues = z.infer<typeof companyFormSchema>
export type CompanyFormInput = z.input<typeof companyFormSchema>

export const companyFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
})
