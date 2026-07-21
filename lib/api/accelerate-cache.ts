/**
 * Prisma Accelerate `cacheStrategy` presets.
 *
 * `DATABASE_ACCELERATE_URL` + `withAccelerate()` only enable pooling + the cache API.
 * Queries stay uncached (0% utilization) until you pass `cacheStrategy` on reads.
 *
 * Use on **read** queries that are hit often. Skip for auth, writes, and ownership checks.
 * Spread via `accelerateArgs(...)` so TypeScript keeps Prisma `include` inference.
 */
export const USER_DATA_CACHE = { ttl: 20, swr: 40 } as const
export const DASHBOARD_CACHE = { ttl: 30, swr: 60 } as const
export const APPLICATION_LIST_CACHE = { ttl: 20, swr: 40 } as const
export const ANALYTICS_CACHE = { ttl: 60, swr: 120 } as const
export const COMPANY_CACHE = { ttl: 60, swr: 120 } as const
export const PIPELINE_CACHE = { ttl: 15, swr: 30 } as const

type AccelerateCacheStrategy = { ttl: number; swr?: number; tags?: string[] }

/** Merge Accelerate cacheStrategy into Prisma query args without breaking typings. */
export function accelerateArgs<T extends object>(args: T, cacheStrategy: AccelerateCacheStrategy): T {
  return { ...args, cacheStrategy } as T
}
