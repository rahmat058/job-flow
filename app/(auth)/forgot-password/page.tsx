import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = {
  title: 'Forgot password · JobFlow',
  description: 'Request a secure link to reset your JobFlow password.',
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot password"
      description="Enter the email on your JobFlow account and we’ll send a one-hour reset link.">
      <ForgotPasswordForm />
    </AuthShell>
  )
}
