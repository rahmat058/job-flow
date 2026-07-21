/**
 * Offset pagination for dashboard data tables (server-driven via URL search params).
 */

export const TABLE_DEFAULT_PAGE_SIZE = 10
export const TABLE_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const
export const TABLE_MAX_PAGE_SIZE = 100

export type SortDirection = 'asc' | 'desc'

export type TableQuery = {
  page: number
  pageSize: number
  skip: number
  sort?: string
  sortDir: SortDirection
}

export type PaginatedResult<T> = {
  rows: T[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export function clampPage(value: number | undefined, fallback = 1): number {
  if (!value || !Number.isFinite(value) || value < 1) return fallback
  return Math.floor(value)
}

export function clampPageSize(
  value: number | undefined,
  fallback = TABLE_DEFAULT_PAGE_SIZE,
  max = TABLE_MAX_PAGE_SIZE,
): number {
  if (!value || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(1, Math.floor(value)))
}

export function parseTableQuery(
  params: Record<string, string | string[] | undefined>,
  defaults?: { pageSize?: number; sort?: string; sortDir?: SortDirection },
): TableQuery {
  const pageRaw = Number(typeof params.page === 'string' ? params.page : undefined)
  const pageSizeRaw = Number(typeof params.pageSize === 'string' ? params.pageSize : undefined)
  const sort = typeof params.sort === 'string' && params.sort ? params.sort : defaults?.sort
  const sortDirRaw = typeof params.sortDir === 'string' ? params.sortDir : defaults?.sortDir
  const sortDir: SortDirection = sortDirRaw === 'asc' ? 'asc' : 'desc'
  const page = clampPage(pageRaw)
  const pageSize = clampPageSize(pageSizeRaw, defaults?.pageSize ?? TABLE_DEFAULT_PAGE_SIZE)
  return { page, pageSize, skip: (page - 1) * pageSize, sort, sortDir }
}

export function toPaginatedResult<T>(
  rows: T[],
  total: number,
  page: number,
  pageSize: number,
): PaginatedResult<T> {
  return {
    rows,
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  }
}

/** Build page numbers with ellipsis for the Origin-style paginator. */
export function buildPageItems(page: number, pageCount: number): Array<number | 'ellipsis'> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1)
  }

  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(pageCount - 1, page + 1)

  if (start > 2) items.push('ellipsis')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < pageCount - 1) items.push('ellipsis')
  items.push(pageCount)
  return items
}
