'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'
import { Logo } from '@/components/layout/logo'
import { StatusScreen } from '@/components/shared/status-screen'
import { Button, ButtonLink } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[JobFlow] route error', error)
  }, [error])

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <header className="relative z-10 flex justify-center px-4 pt-8">
        <Logo href="/" size="md" />
      </header>

      <StatusScreen
        code="Error"
        title="Something went off track"
        description="We hit an unexpected problem loading this page. Try again — your workspace data is safe."
        icon={<AlertTriangle className="size-7" aria-hidden />}
        actions={
          <>
            <Button type="button" variant="primary" size="lg" onClick={() => reset()}>
              <RotateCcw className="size-4" />
              Try again
            </Button>
            <ButtonLink href="/" variant="secondary" size="lg">
              <Home className="size-4" />
              Back to home
            </ButtonLink>
          </>
        }
        footer={
          error.digest ? (
            <p className="text-xsmall font-mono text-neutral-400">Ref: {error.digest}</p>
          ) : process.env.NODE_ENV === 'development' && error.message ? (
            <p className="text-xsmall mx-auto max-w-md break-words font-mono text-neutral-400">
              {error.message}
            </p>
          ) : (
            <p className="text-small text-neutral-500">
              If this keeps happening, refresh the page or return to your{' '}
              <Link href="/dashboard" className="font-semibold text-primary-700 hover:underline">
                dashboard
              </Link>
              .
            </p>
          )
        }
      />
    </div>
  )
}
