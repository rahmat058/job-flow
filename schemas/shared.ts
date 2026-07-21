import { z } from 'zod'

/** Trim strings; treat blank as undefined (optional fields). */
export function emptyToUndefined(value: unknown) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed.length === 0 ? undefined : trimmed
}

export const dateFieldSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date')

export const optionalDateFieldSchema = z.preprocess(emptyToUndefined, dateFieldSchema.optional())

export const dateTimeLocalFieldSchema = z
  .string()
  .trim()
  .min(1, 'Date and time is required')
  .datetime({ local: true, message: 'Enter a valid date and time' })

export const optionalDateTimeLocalFieldSchema = z.preprocess(
  emptyToUndefined,
  z.string().datetime({ local: true, message: 'Enter a valid date and time' }).optional(),
)

export const requiredUrlSchema = z.string().trim().min(1, 'URL is required').url('Enter a valid URL')

export const optionalUrlSchema = z.preprocess(emptyToUndefined, z.string().url('Enter a valid URL').optional())

export const optionalNonNegativeIntegerString = z.preprocess(
  emptyToUndefined,
  z.string().regex(/^\d+$/, 'Enter a whole number').optional(),
)

export const currencyCodeSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .min(3)
    .max(3, 'Use a three-letter currency code')
    .transform((v) => v.toUpperCase())
    .optional(),
)

/** HTML `<select>` with empty placeholder — value must be one of the allowed enum strings. */
export function requiredSelectEnum<T extends readonly [string, ...string[]]>(values: T, message: string) {
  return z.string().refine((v): v is T[number] => (values as readonly string[]).includes(v), { message })
}

/** Optional `<select>` — empty string becomes undefined. */
export function optionalSelectEnum<T extends readonly [string, ...string[]]>(values: T) {
  return z.preprocess(emptyToUndefined, z.enum(values).optional())
}

export function parseCommaSeparatedList(value?: string, max = 30) {
  if (!value?.trim()) return [] as string[]
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, max)
}

export function parseTags(value: unknown) {
  if (Array.isArray(value)) {
    return value
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean)
  }
  if (typeof value !== 'string') return []
  return parseCommaSeparatedList(value, 20)
}

/** Validate optional salary min/max string pair on a form object. */
export function refineSalaryRange(
  data: { salaryMin?: string; salaryMax?: string },
  ctx: z.RefinementCtx,
  maxPath: 'salaryMax' | 'expectedSalaryMax' = 'salaryMax',
) {
  const min = data.salaryMin?.trim() ? Number(data.salaryMin) : undefined
  const max = data.salaryMax?.trim() ? Number(data.salaryMax) : undefined
  if (data.salaryMin?.trim() && Number.isNaN(min)) {
    ctx.addIssue({ code: 'custom', path: ['salaryMin'], message: 'Enter a valid number' })
  }
  if (data.salaryMax?.trim() && Number.isNaN(max)) {
    ctx.addIssue({ code: 'custom', path: [maxPath], message: 'Enter a valid number' })
  }
  if (min != null && max != null && !Number.isNaN(min) && !Number.isNaN(max) && min > max) {
    ctx.addIssue({
      code: 'custom',
      path: [maxPath],
      message: 'Maximum must be ≥ minimum',
    })
  }
}

export function refineDateRange(data: { periodStart?: string; periodEnd?: string }, ctx: z.RefinementCtx) {
  if (!data.periodStart || !data.periodEnd) return
  if (data.periodEnd < data.periodStart) {
    ctx.addIssue({
      code: 'custom',
      path: ['periodEnd'],
      message: 'End date must be on or after the start date',
    })
  }
}
