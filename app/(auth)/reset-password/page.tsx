import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset password · JobFlow',
  description: 'Choose a new password for your JobFlow account.',
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>
}) {
  const params = await searchParams

  return (
    <AuthShell
      title="Reset password"
      description="Choose a new password to regain access to your JobFlow workspace.">
      <ResetPasswordForm email={params.email ?? ''} token={params.token ?? ''} />
    </AuthShell>
  )
}
