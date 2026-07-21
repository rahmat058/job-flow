import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { unsplash } from '@/lib/media/unsplash'

export const metadata: Metadata = {
  title: 'About · JobFlow',
  description:
    'Learn why JobFlow exists — a data-driven workspace for job seekers who want structure, analytics, and private ownership of their search.',
}

export default function AboutPage() {
  return (
    <main>
      <section className="relative isolate min-h-[280px] overflow-hidden">
        <Image
          src={unsplash.aboutOffice}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-neutral-900/70" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <p className="text-xsmall font-semibold tracking-widest text-primary-300 uppercase">
            About
          </p>
          <h1 className="mt-2 text-h1 font-bold text-white">Why JobFlow exists</h1>
          <p className="mt-3 max-w-2xl text-body-lg text-neutral-200">
            A modern full-stack job application tracking platform for people who are actively
            applying — one private workspace instead of scattered notes.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <section className="space-y-4 rounded-md border border-neutral-200 bg-surface p-6 shadow-level-1">
          <h2 className="text-h2 font-semibold text-neutral-900">The problem</h2>
          <p className="text-body-lg text-neutral-700">
            Job seekers lose context across tools, miss follow-ups and interview deadlines, cannot
            tell which sources or résumés convert, and have no structured way to improve their
            strategy. Spreadsheets hide timelines; email folders hide commitments.
          </p>
        </section>

        <section className="mt-6 space-y-4 rounded-md border border-neutral-200 bg-surface p-6 shadow-level-1">
          <h2 className="text-h2 font-semibold text-neutral-900">What we build</h2>
          <p className="text-body-lg text-neutral-700">
            JobFlow combines application tracking, a light recruitment CRM, workflow reminders, and
            analytics — with optional AI later that only consumes <em>your</em> structured JobFlow
            data. It is not a chatbot wrapper and not another generic to-do list.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-body-lg text-neutral-700">
            <li>Centralize every application with stage history and activity timelines</li>
            <li>Visualize the pipeline and measure response, interview, and offer rates</li>
            <li>Keep companies, contacts, interviews, and tasks relationally linked</li>
            <li>Protect each workspace with credentials auth and server-side ownership checks</li>
          </ul>
        </section>

        <section className="mt-6 space-y-4 rounded-md border border-neutral-200 bg-surface p-6 shadow-level-1">
          <h2 className="text-h2 font-semibold text-neutral-900">How we ship</h2>
          <p className="text-body-lg text-neutral-700">
            Delivery is intentional: Phase 1 locks excellent tracking, Phase 2 deepens productivity
            and analytics around real data, and Phase 3 adds carefully scoped AI that never invents
            experience and never auto-changes application status without your confirmation.
          </p>
        </section>

        <div className="mt-8 overflow-hidden rounded-md border border-neutral-200 bg-surface shadow-level-1">
          <div className="relative h-48 w-full sm:h-56">
            <Image
              src={unsplash.dashboardPreview}
              alt="Job search analytics visualization"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
          <div className="p-6">
            <p className="text-body-lg text-neutral-700">
              Ready to organize your search?{' '}
              <Link href="/register" className="font-semibold text-primary-700 hover:underline">
                Create an account
              </Link>{' '}
              or{' '}
              <Link href="/contact" className="font-semibold text-primary-700 hover:underline">
                contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
