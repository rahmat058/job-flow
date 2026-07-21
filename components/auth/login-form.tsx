'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Lock } from 'lucide-react'
import { loginAction } from '@/actions/auth.actions'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { FieldError, FieldLabel } from '@/components/shared/field'
import { safeInternalPath } from '@/lib/marketing/hero-track'
import { loginSchema, type LoginInput } from '@/schemas/auth.schema'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/prisma/seed/constants'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuthStatus, setAuthStatus } from '@/store/slices/auth-ui-slice'
import { pushToast } from '@/store/slices/ui-slice'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = safeInternalPath(searchParams.get('callbackUrl'), '/dashboard')
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((s) => s.authUi)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    if (searchParams.get('reset') === '1') {
      dispatch(
        setAuthStatus({
          message: 'Password updated. Sign in with your new credentials.',
          variant: 'success',
        }),
      )
    }
  }, [searchParams, dispatch])

  const onSubmit = handleSubmit(async (values) => {
    dispatch(clearAuthStatus())
    const result = await loginAction(values)
    if (!result.ok) {
      dispatch(
        setAuthStatus({
          message: result.error ?? 'Unable to sign in.',
          variant: 'error',
        }),
      )
      return
    }
    dispatch(pushToast({ message: 'Signed in successfully.', variant: 'success' }))
    router.push(callbackUrl)
    router.refresh()
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {authStatus.statusMessage && authStatus.statusVariant ? (
        <Alert variant={authStatus.statusVariant}>{authStatus.statusMessage}</Alert>
      ) : null}

      <div className="rounded-md border border-primary-200 bg-primary-50/80 px-3 py-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <p className="text-xsmall font-semibold tracking-wide text-primary-700 uppercase">
              Demo account
            </p>
            <p className="text-small text-neutral-700">
              <span className="font-medium text-neutral-500">Email:</span>{' '}
              <span className="font-mono font-semibold text-neutral-900">{DEMO_EMAIL}</span>
            </p>
            <p className="text-small text-neutral-700">
              <span className="font-medium text-neutral-500">Password:</span>{' '}
              <span className="font-mono font-semibold text-neutral-900">{DEMO_PASSWORD}</span>
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={() => {
              setValue('email', DEMO_EMAIL, { shouldValidate: true })
              setValue('password', DEMO_PASSWORD, { shouldValidate: true })
            }}>
            Use demo
          </Button>
        </div>
      </div>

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
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <FieldLabel htmlFor="password" className="mb-0">
            Password
          </FieldLabel>
          <Link
            href="/forgot-password"
            className="text-small font-medium text-primary-700 hover:underline">
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={Boolean(errors.password)}
          leadingIcon={<Lock className="size-4" />}
          {...register('password')}
        />
        <FieldError>{errors.password?.message}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-body text-neutral-600">
        New to JobFlow?{' '}
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-primary-700 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  )
}
