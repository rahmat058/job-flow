'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, User } from 'lucide-react'
import { registerAction } from '@/actions/auth.actions'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { FieldError, FieldLabel } from '@/components/shared/field'
import { safeInternalPath } from '@/lib/marketing/hero-track'
import { registerSchema, type RegisterInput } from '@/schemas/auth.schema'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuthStatus, setAuthStatus } from '@/store/slices/auth-ui-slice'
import { pushToast } from '@/store/slices/ui-slice'

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = safeInternalPath(searchParams.get('callbackUrl'), '/dashboard')
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((s) => s.authUi)

  const {
    register,
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  })

  const password = watch('password')

  // Re-check confirm when password changes (watch-driven match validation).
  useEffect(() => {
    if (!touchedFields.confirmPassword) return
    void trigger('confirmPassword')
  }, [password, touchedFields.confirmPassword, trigger])

  const onSubmit = handleSubmit(async (values) => {
    dispatch(clearAuthStatus())
    const result = await registerAction(values)
    if (!result.ok) {
      dispatch(
        setAuthStatus({
          message: result.error ?? 'Unable to create account.',
          variant: 'error',
        }),
      )
      return
    }
    dispatch(
      pushToast({
        message: result.message ?? 'Account created. Check your email to verify.',
        variant: 'success',
      }),
    )
    const verifyParams = new URLSearchParams({
      email: values.email,
      registered: '1',
      callbackUrl,
    })
    router.push(`/verify-email?${verifyParams.toString()}`)
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {authStatus.statusMessage && authStatus.statusVariant === 'error' ? (
        <Alert variant="error">{authStatus.statusMessage}</Alert>
      ) : null}

      <div>
        <FieldLabel htmlFor="name">Full name</FieldLabel>
        <Input
          id="name"
          type="text"
          autoComplete="name"
          placeholder="Alex Rivera"
          error={Boolean(errors.name)}
          leadingIcon={<User className="size-4" />}
          {...register('name')}
        />
        <FieldError>{errors.name?.message}</FieldError>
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
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={Boolean(errors.password)}
          leadingIcon={<Lock className="size-4" />}
          {...register('password')}
        />
        <FieldError>{errors.password?.message}</FieldError>
        {!errors.password ? (
          <p className="mt-1 text-small text-neutral-500">
            Use 8+ characters with a letter and a number.
          </p>
        ) : null}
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

      <div>
        <Controller
          name="acceptTerms"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="acceptTerms"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              onBlur={field.onBlur}
              name={field.name}
              label={
                <span>
                  I agree to the{' '}
                  <Link href="/terms" className="font-semibold text-primary-700 hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="font-semibold text-primary-700 hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              }
            />
          )}
        />
        <FieldError>{errors.acceptTerms?.message}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-body text-neutral-600">
        Already have an account?{' '}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-primary-700 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}
