'use client'

import { useEffect } from 'react'
import './globals.css'

/**
 * Root-level error UI (replaces root layout when it fails).
 * Must render its own <html> / <body> — keep deps minimal.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[JobFlow] global error', error)
  }, [error])

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-background font-sans text-neutral-900 antialiased">
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--primary-100)_0%,transparent_55%)]"
            aria-hidden
          />

          <div className="relative w-full max-w-lg text-center">
            <div
              className="mx-auto mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-primary-700 text-lg font-bold text-white shadow-level-2 ring-4 ring-primary-100"
              aria-hidden>
              JF
            </div>

            <p className="text-xsmall font-semibold tracking-[0.2em] text-primary-700 uppercase">
              Critical error
            </p>
            <h1 className="mt-2 text-h1 font-bold tracking-tight text-neutral-900">
              JobFlow couldn’t recover
            </h1>
            <p className="text-body-lg mx-auto mt-3 max-w-md text-neutral-600">
              A serious error stopped the app shell from loading. Retry, or reload the page.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-primary-700 px-5 text-body font-semibold text-white transition-colors hover:bg-[#117560]">
                Try again
              </button>
              <a
                href="/"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-primary-700 bg-surface px-5 text-body font-semibold text-primary-700 transition-colors hover:bg-primary-100">
                Go to home
              </a>
            </div>

            {error.digest ? (
              <p className="text-xsmall mt-8 font-mono text-neutral-400">Ref: {error.digest}</p>
            ) : null}
          </div>
        </div>
      </body>
    </html>
  )
}
