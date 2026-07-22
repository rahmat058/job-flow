import { PrismaPg } from '@prisma/adapter-pg'
import { withAccelerate } from '@prisma/extension-accelerate'

import { PrismaClient } from '@/app/generated/prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Accelerate lags behind new Prisma releases (P6006).
 * Default runtime uses direct `DATABASE_URL` via `@prisma/adapter-pg`.
 * Set `PRISMA_USE_ACCELERATE=1` only when Accelerate supports your Prisma version.
 */
export function isPrismaAccelerateEnabled(): boolean {
  return process.env.PRISMA_USE_ACCELERATE === '1' && Boolean(process.env.DATABASE_ACCELERATE_URL)
}

function createDirectAdapter(connectionString: string) {
  // Prisma Postgres pooled hosts need TLS; Node `pg` treats `sslmode=require` as verify-full
  // and can fail certificate checks. Disable CA verification for *.db.prisma.io only.
  const isPrismaPostgres = /\.db\.prisma\.io(?::\d+)?$/i.test(
    (() => {
      try {
        return new URL(connectionString).hostname
      } catch {
        return ''
      }
    })(),
  )

  return new PrismaPg({
    connectionString,
    ...(isPrismaPostgres ? { ssl: { rejectUnauthorized: false } } : {}),
  })
}

export function createJobFlowPrismaClient(): PrismaClient {
  const accelerateUrl = process.env.DATABASE_ACCELERATE_URL
  if (process.env.PRISMA_USE_ACCELERATE === '1' && accelerateUrl) {
    return new PrismaClient({
      accelerateUrl,
    }).$extends(withAccelerate()) as unknown as PrismaClient
  }

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set (expected a direct postgres://… URL)')
  }
  if (
    connectionString.startsWith('prisma://') ||
    connectionString.startsWith('prisma+postgres://')
  ) {
    throw new Error(
      'DATABASE_URL must be a direct postgres:// (or postgresql://) URL. Accelerate URLs belong in DATABASE_ACCELERATE_URL and require PRISMA_USE_ACCELERATE=1.',
    )
  }

  return new PrismaClient({ adapter: createDirectAdapter(connectionString) })
}

const prisma = globalForPrisma.prisma ?? createJobFlowPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
