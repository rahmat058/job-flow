import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata: Metadata = {
  title: 'Create account · JobFlow',
  description: 'Register for JobFlow with email and password, then verify your inbox.',
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create account"
      description="Start a private JobFlow workspace. We’ll email a verification link before you can sign in.">
      <Suspense fallback={<p className="text-body text-neutral-500">Loading…</p>}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  )
}
