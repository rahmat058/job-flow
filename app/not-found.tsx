import type { Metadata } from 'next'
import Link from 'next/link'
import { FileQuestion, Home, LayoutDashboard } from 'lucide-react'
import { Logo } from '@/components/layout/logo'
import { StatusScreen } from '@/components/shared/status-screen'
import { ButtonLink } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Page not found · JobFlow',
  description: 'This JobFlow page does not exist or was moved.',
}

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <header className="relative z-10 flex justify-center px-4 pt-8">
        <Logo href="/" size="md" />
      </header>

      <StatusScreen
        code="404"
        title="This page isn’t in your pipeline"
        description="The link may be broken, outdated, or the page was moved. Head back home or open your workspace to keep tracking."
        icon={<FileQuestion className="size-7" aria-hidden />}
        actions={
          <>
            <ButtonLink href="/" variant="primary" size="lg">
              <Home className="size-4" />
              Back to home
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="secondary" size="lg">
              <LayoutDashboard className="size-4" />
              Open dashboard
            </ButtonLink>
          </>
        }
        footer={
          <p className="text-small text-neutral-500">
            Looking for an application? Try{' '}
            <Link href="/applications" className="font-semibold text-primary-700 hover:underline">
              Applications
            </Link>{' '}
            or{' '}
            <Link href="/search" className="font-semibold text-primary-700 hover:underline">
              Search
            </Link>
            .
          </p>
        }
      />
    </div>
  )
}
