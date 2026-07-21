import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Sign in · JobFlow',
  description: 'Sign in to your JobFlow workspace with email and password.',
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in"
      description="Access your private job search workspace with email and password — no OAuth providers.">
      <Suspense fallback={<p className="text-body text-neutral-500">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
