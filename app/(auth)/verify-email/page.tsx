import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { VerifyEmailPanel } from '@/components/auth/verify-email-panel'

export const metadata: Metadata = {
  title: 'Verify email · JobFlow',
  description: 'Confirm your email address to activate your JobFlow workspace.',
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string; registered?: string; callbackUrl?: string }>
}) {
  const params = await searchParams

  return (
    <AuthShell
      title="Verify your email"
      description="Confirm your inbox so JobFlow can unlock your private dashboard.">
      <VerifyEmailPanel
        email={params.email ?? ''}
        token={params.token ?? ''}
        registered={params.registered === '1'}
        callbackUrl={params.callbackUrl}
      />
    </AuthShell>
  )
}
