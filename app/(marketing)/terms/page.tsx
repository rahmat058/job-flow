import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service · JobFlow',
  description: 'Terms governing use of the JobFlow job search workspace.',
}

export default function TermsPage() {
  return (
    <main className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-md border border-neutral-200 bg-surface p-6 shadow-level-1 sm:p-8">
      <p className="text-xsmall font-semibold tracking-widest text-primary-700 uppercase">Legal</p>
      <h1 className="mt-2 text-h1 font-bold text-neutral-900">Terms of Service</h1>
      <p className="mt-2 text-small text-neutral-500">Last updated: July 14, 2026</p>

      <div className="prose-jobflow mt-8 space-y-8 text-body-lg text-neutral-700">
        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">1. Agreement</h2>
          <p>
            By creating a JobFlow account or using the service, you agree to these Terms. JobFlow
            provides a private workspace for organizing job applications, companies, contacts,
            interviews, tasks, and related analytics. If you do not agree, do not use the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">2. Accounts</h2>
          <p>
            You must register with a valid email and password (credentials only — JobFlow does not
            offer Google or GitHub OAuth). You are responsible for keeping your credentials secure
            and for activity under your account. You must verify your email before accessing the
            protected dashboard.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">3. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>Attempt to access another user’s workspace or data</li>
            <li>Abuse email verification, password reset, or rate-limited APIs</li>
            <li>Upload malware or unlawful content into notes, files, or messages</li>
            <li>Use JobFlow to harass employers, recruiters, or other individuals</li>
            <li>Reverse-engineer or disrupt service infrastructure</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">4. Your content</h2>
          <p>
            You retain ownership of applications, notes, résumés, and other content you store. You
            grant JobFlow a limited license to host, process, and display that content solely to
            provide the service to you. You may export or delete your account subject to product
            capabilities described in the Privacy Policy.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">5. AI features</h2>
          <p>
            Optional AI tools (when enabled in later phases) are assistive only. They must not invent
            professional experience and will not change application status without your explicit
            confirmation. You remain responsible for any materials you submit to employers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">6. Service availability</h2>
          <p>
            JobFlow is provided “as is.” We aim for reliable uptime but do not guarantee
            uninterrupted access. Features may change as we ship Phase 1 tracking, Phase 2
            productivity, and Phase 3 intelligence.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">7. Limitation of liability</h2>
          <p>
            To the fullest extent permitted by law, JobFlow is not liable for indirect, incidental,
            or consequential damages arising from your use of the service, including outcomes of
            your job search. Tracking tools support decisions; they do not guarantee employment.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">8. Changes</h2>
          <p>
            We may update these Terms. Material changes will be reflected on this page with a new
            “Last updated” date. Continued use after changes constitutes acceptance.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">9. Contact</h2>
          <p>
            Questions about these Terms? Visit{' '}
            <Link href="/contact" className="font-semibold text-primary-700 hover:underline">
              Contact
            </Link>{' '}
            or review our{' '}
            <Link href="/privacy" className="font-semibold text-primary-700 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
      </div>
      </div>
    </main>
  )
}
