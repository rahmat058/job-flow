import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Mail, MapPin, MessageSquare } from 'lucide-react'
import { ContactForm } from '@/components/marketing/contact-form'
import { unsplash } from '@/lib/media/unsplash'

export const metadata: Metadata = {
  title: 'Contact · JobFlow',
  description: 'Reach the JobFlow team with product questions, feedback, or account help.',
}

export default function ContactPage() {
  return (
    <main>
      <section className="border-b border-neutral-200 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-0 lg:grid-cols-2">
          <div className="relative min-h-[220px] lg:min-h-full">
            <Image
              src={unsplash.contactDesk}
              alt="Desk workspace for support conversations"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-primary-700/25" aria-hidden />
          </div>
          <div className="px-4 py-12 sm:px-8 lg:py-16">
            <p className="text-xsmall font-semibold tracking-widest text-primary-700 uppercase">
              Contact
            </p>
            <h1 className="mt-2 text-h1 font-bold text-neutral-900">Talk with JobFlow</h1>
            <p className="mt-3 text-body-lg text-neutral-600">
              Questions about your workspace, verification email, or product roadmap? Send a message
              — we read every note from job seekers building their pipelines.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <aside className="space-y-4">
            <div className="rounded-md border border-neutral-200 bg-surface p-5 shadow-level-1">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-coral-100 text-coral-600">
                  <Mail className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="text-h3 font-semibold text-neutral-900">Email</h2>
                  <p className="mt-1 text-body text-neutral-600">support@jobflow.app</p>
                </div>
              </div>
            </div>
            <div className="rounded-md border border-neutral-200 bg-surface p-5 shadow-level-1">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <MessageSquare className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="text-h3 font-semibold text-neutral-900">Product feedback</h2>
                  <p className="mt-1 text-body text-neutral-600">
                    Pipeline stages, analytics ideas, and UX polish all come from real search
                    workflows — tell us what’s broken or missing.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-md border border-neutral-200 bg-surface p-5 shadow-level-1">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-tan-100 text-neutral-700">
                  <MapPin className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="text-h3 font-semibold text-neutral-900">Privacy</h2>
                  <p className="mt-1 text-body text-neutral-600">
                    Your applications stay in your workspace. See our{' '}
                    <Link href="/privacy" className="font-semibold text-primary-700 hover:underline">
                      Privacy Policy
                    </Link>{' '}
                    for how account data is handled.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <div className="rounded-md border border-neutral-200 bg-surface p-6 shadow-level-2 sm:p-8">
            <h2 className="text-h2 font-semibold text-neutral-900">Send a message</h2>
            <p className="mt-1 text-body text-neutral-600">
              We typically respond within a few business days.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
