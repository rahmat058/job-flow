'use server'

import bcrypt from 'bcryptjs'
import { AuthError } from 'next-auth'
import { signIn, signOut } from '@/lib/auth'
import {
  sendEmailVerificationEmail,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from '@/lib/emails/send-auth-email'
import prisma from '@/lib/prisma'
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@/schemas/auth.schema'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { provisionNewUserWorkspace } from '@/lib/onboarding/provision-user'
import { authTokenId, createRawToken, getAuthBaseUrl, hashAuthToken } from '@/lib/auth-tokens'

export type AuthActionResult = {
  ok: boolean
  error?: string
  message?: string
}

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? 'Invalid input'
}

export async function registerAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) }
  }

  const { name, email, password } = parsed.data
  const normalizedEmail = email.trim().toLowerCase()

  const existing = await prisma.user.findFirst({
    where: { email: normalizedEmail, ...NOT_DELETED },
  })
  if (existing) {
    return { ok: false, error: 'An account with this email already exists.' }
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: name.trim(),
      passwordHash,
      emailVerified: false,
      timezone: 'UTC',
      dateFormat: 'MMM_D_YYYY',
      timeFormat: 'h_mm_a',
      profile: {
        create: {},
      },
    },
  })

  await provisionNewUserWorkspace(user.id)

  const rawToken = createRawToken()
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000)

  await prisma.verificationToken.deleteMany({
    where: { identifier: authTokenId.emailVerify(normalizedEmail) },
  })

  await prisma.verificationToken.create({
    data: {
      identifier: authTokenId.emailVerify(normalizedEmail),
      token: hashAuthToken(rawToken),
      expires,
    },
  })

  const verifyUrl = `${getAuthBaseUrl()}/verify-email?email=${encodeURIComponent(normalizedEmail)}&token=${rawToken}`

  await sendEmailVerificationEmail({
    to: normalizedEmail,
    name: user.name ?? undefined,
    verifyUrl,
  })

  return {
    ok: true,
    message: 'Account created. Check your email to verify before signing in.',
  }
}

export async function loginAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) }
  }

  const email = parsed.data.email.trim().toLowerCase()
  const { password } = parsed.data

  const user = await prisma.user.findFirst({
    where: { email, ...NOT_DELETED },
  })

  if (!user?.passwordHash) {
    return { ok: false, error: 'Invalid email or password.' }
  }

  if (!user.emailVerified) {
    return {
      ok: false,
      error: 'Verify your email before signing in. Check your inbox for the link.',
    }
  }

  try {
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result && typeof result === 'object' && 'error' in result && result.error) {
      return { ok: false, error: 'Invalid email or password.' }
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, error: 'Invalid email or password.' }
    }
    // NEXT_REDIRECT and other control-flow errors must propagate
    throw error
  }

  return { ok: true }
}

export async function forgotPasswordAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) }
  }

  const email = parsed.data.email.trim().toLowerCase()
  const user = await prisma.user.findFirst({
    where: { email, ...NOT_DELETED },
  })

  // Always succeed to avoid email enumeration
  if (!user) {
    return {
      ok: true,
      message: 'If an account exists for that email, a reset link is on the way.',
    }
  }

  const rawToken = createRawToken()
  const expires = new Date(Date.now() + 60 * 60 * 1000)

  await prisma.verificationToken.deleteMany({
    where: { identifier: authTokenId.passwordReset(email) },
  })

  await prisma.verificationToken.create({
    data: {
      identifier: authTokenId.passwordReset(email),
      token: hashAuthToken(rawToken),
      expires,
    },
  })

  const resetUrl = `${getAuthBaseUrl()}/reset-password?email=${encodeURIComponent(email)}&token=${rawToken}`

  await sendPasswordResetEmail({
    to: email,
    name: user.name ?? undefined,
    resetUrl,
  })

  return {
    ok: true,
    message: 'If an account exists for that email, a reset link is on the way.',
  }
}

export async function resetPasswordAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) }
  }

  const email = parsed.data.email.trim().toLowerCase()
  const { token, password } = parsed.data

  const record = await prisma.verificationToken.findFirst({
    where: {
      identifier: authTokenId.passwordReset(email),
      token: hashAuthToken(token),
    },
  })

  if (!record || record.expires < new Date()) {
    return { ok: false, error: 'This reset link is invalid or has expired.' }
  }

  const user = await prisma.user.findFirst({
    where: { email, ...NOT_DELETED },
  })
  if (!user) {
    return { ok: false, error: 'This reset link is invalid or has expired.' }
  }

  const passwordHash = await bcrypt.hash(password, 12)

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    }),
    prisma.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: record.identifier,
          token: record.token,
        },
      },
    }),
  ])

  await sendPasswordChangedEmail({
    to: email,
    name: user.name ?? undefined,
  })

  return {
    ok: true,
    message: 'Password updated. You can sign in with your new password.',
  }
}

export async function verifyEmailAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = verifyEmailSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) }
  }

  const email = parsed.data.email.trim().toLowerCase()
  const { token } = parsed.data

  const record = await prisma.verificationToken.findFirst({
    where: {
      identifier: authTokenId.emailVerify(email),
      token: hashAuthToken(token),
    },
  })

  if (!record || record.expires < new Date()) {
    return { ok: false, error: 'This verification link is invalid or has expired.' }
  }

  const user = await prisma.user.findFirst({
    where: { email, ...NOT_DELETED },
  })
  if (!user) {
    return { ok: false, error: 'This verification link is invalid or has expired.' }
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    }),
    prisma.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: record.identifier,
          token: record.token,
        },
      },
    }),
  ])

  await sendWelcomeEmail({
    to: email,
    name: user.name ?? undefined,
  })

  return {
    ok: true,
    message: 'Email verified. You can sign in to your JobFlow workspace.',
  }
}

export async function signOutAction() {
  await signOut({ redirectTo: '/login' })
}
