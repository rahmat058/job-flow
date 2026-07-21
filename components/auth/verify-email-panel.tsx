'use client'

import { useEffect, useRef } from 'react'
import { verifyEmailAction } from '@/actions/auth.actions'
import { Alert } from '@/components/ui/alert'
import { ButtonLink } from '@/components/ui/button'
import { safeInternalPath } from '@/lib/marketing/hero-track'
import { pushToast } from '@/store/slices/ui-slice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearAuthStatus, setAuthStatus, setLastVerifiedEmail } from '@/store/slices/auth-ui-slice'

export function VerifyEmailPanel({
  email,
  token,
  registered,
  callbackUrl,
}: {
  email: string
  token: string
  registered?: boolean
  callbackUrl?: string
}) {
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((s) => s.authUi)
  const started = useRef(false)
  const nextPath = safeInternalPath(callbackUrl, '/dashboard')
  const loginHref = `/login?callbackUrl=${encodeURIComponent(nextPath)}`

  useEffect(() => {
    if (registered && !token) {
      dispatch(
        setAuthStatus({
          message: 'Account created. Open the verification link we emailed you to activate your workspace.',
          variant: 'info',
        }),
      )
    }
  }, [registered, token, dispatch])

  useEffect(() => {
    if (!email || !token || started.current) return
    started.current = true

    void (async () => {
      dispatch(clearAuthStatus())
      const result = await verifyEmailAction({ email, token })
      if (!result.ok) {
        dispatch(
          setAuthStatus({
            message: result.error ?? 'Verification failed.',
            variant: 'error',
          }),
        )
        return
      }
      dispatch(setLastVerifiedEmail(email))
      dispatch(
        setAuthStatus({
          message: result.message ?? 'Email verified.',
          variant: 'success',
        }),
      )
      dispatch(
        pushToast({
          message: result.message ?? 'Email verified. You can sign in.',
          variant: 'success',
        }),
      )
    })()
  }, [email, token, dispatch])

  const verifying = Boolean(token) && !authStatus.statusMessage

  return (
    <div className="space-y-4">
      {authStatus.statusMessage && authStatus.statusVariant ? (
        <Alert variant={authStatus.statusVariant}>{authStatus.statusMessage}</Alert>
      ) : null}

      {verifying ? <p className="text-body text-neutral-600">Verifying your email…</p> : null}

      {!token && !registered ? (
        <Alert variant="warning">
          Open the verification link from your email, or register again if the link expired.
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <ButtonLink href={loginHref} variant="primary" size="md" className="flex-1">
          Continue to sign in
        </ButtonLink>
        <ButtonLink
          href={`/register?callbackUrl=${encodeURIComponent(nextPath)}`}
          variant="secondary"
          size="md"
          className="flex-1">
          Create another account
        </ButtonLink>
      </div>
    </div>
  )
}
