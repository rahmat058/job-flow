import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { createJobFlowAuthAdapter } from '@/lib/auth/prisma-adapter'
import { authConfig } from '@/lib/auth.config'
import { authTokenId, hashAuthToken } from '@/lib/auth-tokens'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { loadUserAuthProfile, UserAuthProfileLoadError, type UserAuthProfile } from '@/lib/user-auth-profile'
import type { AppRole } from '@/types/auth'

/** Re-check the User row at most once per minute in the JWT callback. */
const PROFILE_REFRESH_MS = 60_000

function profileFromSessionUser(user: {
  id: string
  email?: string | null
  name?: string | null
  image?: string | null
  role?: AppRole
  isEmailVerified?: boolean
}): UserAuthProfile {
  return {
    id: user.id,
    email: user.email ?? '',
    name: user.name ?? null,
    image: user.image ?? null,
    role: user.role ?? 'USER',
    emailVerified: Boolean(user.isEmailVerified),
  }
}

/** After db resets, stale JWTs must not map to missing users. */
export async function requireSessionUser() {
  const session = await auth()
  if (!session?.user?.id) return null

  try {
    return await loadUserAuthProfile(session.user.id)
  } catch (error) {
    if (error instanceof UserAuthProfileLoadError) {
      console.error('[auth] requireSessionUser: DB/Accelerate blip — using JWT claims', error.cause)
      return profileFromSessionUser(session.user)
    }
    throw error
  }
}

/**
 * JobFlow auth — Credentials provider only (email + password).
 * No Google / GitHub OAuth providers.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: createJobFlowAuthAdapter(prisma),
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        verificationToken: { label: 'Verification Token', type: 'text' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toString().trim().toLowerCase()
        const verificationToken = credentials?.verificationToken?.toString()
        const password = credentials?.password?.toString()

        if (!email) return null

        if (verificationToken) {
          const user = await prisma.user.findFirst({ where: { email, ...NOT_DELETED } })
          if (!user) return null

          const record = await prisma.verificationToken.findFirst({
            where: {
              identifier: authTokenId.oneTimeLogin(user.id),
              token: hashAuthToken(verificationToken),
            },
          })

          if (!record || record.expires < new Date()) return null

          await prisma.verificationToken.delete({
            where: {
              identifier_token: {
                identifier: record.identifier,
                token: record.token,
              },
            },
          })

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        }

        if (!password) return null

        const user = await prisma.user.findFirst({ where: { email, ...NOT_DELETED } })
        if (!user?.passwordHash) return null

        const valid = await bcrypt.compare(password, user.passwordHash)
        if (!valid) return null

        if (!user.emailVerified) return null

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger, session: updateSession }) {
      if (trigger === 'update' && updateSession && 'image' in updateSession) {
        token.picture = updateSession.image ?? null
      }

      if (user?.id) {
        token.sub = user.id
        if (user.email) token.email = user.email
        if (user.image) token.picture = user.image
        token.authProvider = 'credentials'

        try {
          const profile = await loadUserAuthProfile(user.id)
          token.role = profile?.role ?? (user.role as AppRole | undefined) ?? 'USER'
          token.isEmailVerified = profile?.emailVerified ?? false
          token.picture = profile?.image ?? user.image ?? token.picture
          token.profileFetchedAt = Date.now()
        } catch (error) {
          console.error('[auth] jwt: profile load failed on sign-in', error)
          token.role = (user.role as AppRole | undefined) ?? 'USER'
          token.isEmailVerified = false
          token.profileFetchedAt = Date.now()
        }
        return token
      }

      if (!token.sub) return token

      const fetchedAt = typeof token.profileFetchedAt === 'number' ? token.profileFetchedAt : 0
      if (Date.now() - fetchedAt < PROFILE_REFRESH_MS) {
        return token
      }

      try {
        const profile = await loadUserAuthProfile(token.sub)
        if (!profile) {
          delete token.sub
          delete token.role
          delete token.isEmailVerified
          delete token.profileFetchedAt
          return token
        }

        token.role = profile.role
        token.email = profile.email
        token.isEmailVerified = profile.emailVerified
        token.picture = profile.image
        token.profileFetchedAt = Date.now()
        return token
      } catch (error) {
        // Accelerate / DB blips must not clear the session (JWTSessionError).
        console.error('[auth] jwt: profile refresh failed — keeping token', error)
        return token
      }
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
        session.user.role = (token.role as AppRole | undefined) ?? 'USER'
        session.user.isEmailVerified = Boolean(token.isEmailVerified)
        session.user.authProvider = 'credentials'
        session.user.image = (token.picture as string | null | undefined) ?? null
        return session
      }

      // @ts-expect-error clear NextAuth session user payload
      session.user = undefined
      return session
    },
  },
})
