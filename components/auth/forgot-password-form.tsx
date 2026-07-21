'use client'

import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { forgotPasswordAction } from '@/actions/auth.actions'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FieldError, FieldLabel } from '@/components/shared/field'
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/schemas/auth.schema'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuthStatus, setAuthStatus } from '@/store/slices/auth-ui-slice'
import { pushToast } from '@/store/slices/ui-slice'

export function ForgotPasswordForm() {
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((s) => s.authUi)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    dispatch(clearAuthStatus())
    const result = await forgotPasswordAction(values)
    if (!result.ok) {
      dispatch(
        setAuthStatus({
          message: result.error ?? 'Unable to send reset email.',
          variant: 'error',
        }),
      )
      return
    }
    const message = result.message ?? 'Check your email for a reset link.'
    dispatch(setAuthStatus({ message, variant: 'success' }))
    dispatch(pushToast({ message, variant: 'success' }))
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {authStatus.statusMessage && authStatus.statusVariant ? (
        <Alert variant={authStatus.statusVariant}>{authStatus.statusMessage}</Alert>
      ) : null}

      <div>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={Boolean(errors.email)}
          leadingIcon={<Mail className="size-4" />}
          {...register('email')}
        />
        <FieldError>{errors.email?.message}</FieldError>
        <p className="mt-1 text-small text-neutral-500">
          We’ll send a one-hour reset link if an account exists for this address.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send reset link'}
      </Button>

      <p className="text-center text-body text-neutral-600">
        <Link href="/login" className="font-semibold text-primary-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  )
}
