import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import type { AppRole } from '@/types/auth'

const userAuthSelect = {
  id: true,
  email: true,
  name: true,
  image: true,
  role: true,
  emailVerified: true,
} as const

export type UserAuthProfile = {
  id: string
  email: string
  name: string | null
  image: string | null
  role: AppRole
  emailVerified: boolean
}

export class UserAuthProfileLoadError extends Error {
  constructor(cause: unknown) {
    super('Failed to load user auth profile')
    this.name = 'UserAuthProfileLoadError'
    this.cause = cause
  }
}

function isMissingUserError(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === 'P2025'
}

/**
 * Loads the live User row for session / ownership checks.
 * Returns `null` when the user is missing or soft-deleted.
 * Throws `UserAuthProfileLoadError` on transient DB / Accelerate failures
 * (callers must not treat that as “signed out”).
 */
export async function loadUserAuthProfile(userId: string): Promise<UserAuthProfile | null> {
  try {
    const user = await prisma.user.findFirst({
      where: { id: userId, ...NOT_DELETED },
      select: userAuthSelect,
    })

    if (!user) return null

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role as AppRole,
      emailVerified: user.emailVerified,
    }
  } catch (error) {
    if (isMissingUserError(error)) return null
    throw new UserAuthProfileLoadError(error)
  }
}
