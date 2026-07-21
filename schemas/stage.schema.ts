import { z } from 'zod'
import { emptyToUndefined } from '@/schemas/shared'

export const STAGE_COLOR_OPTIONS = [
  { value: '#94A3B8', label: 'Slate' },
  { value: '#14856E', label: 'Teal' },
  { value: '#0D9488', label: 'Sea green' },
  { value: '#0891B2', label: 'Cyan' },
  { value: '#2563EB', label: 'Blue' },
  { value: '#7C3AED', label: 'Violet' },
  { value: '#16A34A', label: 'Green' },
  { value: '#DC2626', label: 'Red' },
  { value: '#C2410C', label: 'Orange' },
  { value: '#78716C', label: 'Stone' },
] as const

export const createStageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(60),
  color: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
  ),
  isTerminal: z.boolean().optional(),
})

export const updateStageSchema = z.object({
  id: z.string().cuid(),
  name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(60).optional()),
  color: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
  ),
  isTerminal: z.boolean().optional(),
})

export const deleteStageSchema = z.object({
  id: z.string().cuid(),
  moveToStageId: z.preprocess(emptyToUndefined, z.string().cuid().optional()),
})

export const reorderStagesSchema = z.object({
  orderedIds: z.array(z.string().cuid()).min(1),
})

export type CreateStageValues = z.infer<typeof createStageSchema>
export type UpdateStageValues = z.infer<typeof updateStageSchema>
export type DeleteStageValues = z.infer<typeof deleteStageSchema>
