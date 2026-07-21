import { z } from 'zod'
import { applicationFilterSchema } from '@/schemas/application.schema'

export const savedViewFiltersSchema = applicationFilterSchema

export const savedViewFormSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  filters: savedViewFiltersSchema,
  isDefault: z.boolean().optional(),
})

export type SavedViewFormValues = z.infer<typeof savedViewFormSchema>
