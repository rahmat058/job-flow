'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { resetPasswordAction } from '@/actions/auth.actions'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { PasswordInput } from '@/components/ui/password-input'
import { FieldError, FieldLabel } from '@/components/shared/field'
import { resetPasswordSchema, type ResetPasswordInput } from '@/schemas/auth.schema'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuthStatus, setAuthStatus } from '@/store/slices/auth-ui-slice'
import { pushToast } from '@/store/slices/ui-slice'

type ResetFormValues = ResetPasswordInput

export function ResetPasswordForm({
  email,
  token,
}: {
  email: string
  token: string
}) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((s) => s.authUi)
  const missing = !email || !token

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email,
      token,
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    dispatch(clearAuthStatus())
    const result = await resetPasswordAction(values)
    if (!result.ok) {
      dispatch(
        setAuthStatus({
          message: result.error ?? 'Unable to reset password.',
          variant: 'error',
        }),
      )
      return
    }
    dispatch(
      pushToast({
        message: result.message ?? 'Password updated.',
        variant: 'success',
      }),
    )
    router.push('/login?reset=1')
  })

  if (missing) {
    return (
      <div className="space-y-4">
        <Alert variant="error">
          This reset link is incomplete. Request a new password reset email.
        </Alert>
        <Link
          href="/forgot-password"
          className="inline-flex w-full items-center justify-center rounded-md bg-primary-700 px-4 py-2 text-body font-semibold text-white">
          Request a new link
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {authStatus.statusMessage && authStatus.statusVariant === 'error' ? (
        <Alert variant="error">{authStatus.statusMessage}</Alert>
      ) : null}

      <input type="hidden" {...register('email')} />
      <input type="hidden" {...register('token')} />

      <div>
        <FieldLabel htmlFor="password">New password</FieldLabel>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={Boolean(errors.password)}
          leadingIcon={<Lock className="size-4" />}
          {...register('password')}
        />
        <FieldError>{errors.password?.message}</FieldError>
      </div>

      <div>
        <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="••••••••"
          error={Boolean(errors.confirmPassword)}
          leadingIcon={<Lock className="size-4" />}
          {...register('confirmPassword')}
        />
        <FieldError>{errors.confirmPassword?.message}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Updating…' : 'Update password'}
      </Button>
    </form>
  )
}
