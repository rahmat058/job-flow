import type { AppRole, AuthMethodId } from '@/types/auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: AppRole
      isEmailVerified: boolean
      authProvider?: AuthMethodId
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }

  interface User {
    role?: AppRole
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: AppRole
    isEmailVerified?: boolean
    authProvider?: AuthMethodId
    picture?: string | null
    /** Epoch ms of last successful User row refresh for this JWT. */
    profileFetchedAt?: number
  }
}
