import { z } from 'zod'

function emptyToUndefined(value: unknown) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed.length === 0 ? undefined : trimmed
}

export const linkApplicationContactSchema = z.object({
  contactId: z.string().trim().min(1, 'Select a contact'),
  roleNote: z.preprocess(emptyToUndefined, z.string().max(200).optional()),
})

export type LinkApplicationContactValues = z.infer<typeof linkApplicationContactSchema>
