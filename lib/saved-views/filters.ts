import { applicationFilterSchema } from '@/schemas/application.schema'

export type { ApplicationFilterInput } from '@/schemas/application.schema'
export { applicationFilterSchema }
export { savedViewFiltersSchema } from '@/schemas/saved-view.schema'

export function filtersToSearchParams(filters: unknown): string {
  const parsed = applicationFilterSchema.safeParse(filters)
  if (!parsed.success) return '/applications'
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value) params.set(key, value)
  }
  const qs = params.toString()
  return qs ? `/applications?${qs}` : '/applications'
}
