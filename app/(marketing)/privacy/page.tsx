import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy · JobFlow',
  description: 'How JobFlow collects, stores, and protects your job search workspace data.',
}

export default function PrivacyPage() {
  return (
    <main className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-md border border-neutral-200 bg-surface p-6 shadow-level-1 sm:p-8">
      <p className="text-xsmall font-semibold tracking-widest text-primary-700 uppercase">Legal</p>
      <h1 className="mt-2 text-h1 font-bold text-neutral-900">Privacy Policy</h1>
      <p className="mt-2 text-small text-neutral-500">Last updated: July 14, 2026</p>

      <div className="mt-8 space-y-8 text-body-lg text-neutral-700">
        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">1. Overview</h2>
          <p>
            JobFlow is a private job search workspace. We collect only what we need to authenticate
            you, run your pipeline, send transactional email, and improve the product. We do not
            sell your application data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">2. Data we collect</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-neutral-900">Account:</strong> name, email,
              password hash, email verification status, timezone, optional avatar
            </li>
            <li>
              <strong className="font-semibold text-neutral-900">Profile:</strong> professional title,
              locations, remote preference, experience, technologies, target roles, salary
              expectations
            </li>
            <li>
              <strong className="font-semibold text-neutral-900">Workspace content:</strong>{' '}
              applications, companies, contacts, interviews, tasks, notes, résumés, and analytics
              derived from them
            </li>
            <li>
              <strong className="font-semibold text-neutral-900">Technical:</strong> session tokens,
              security logs, and email delivery metadata for verification and password reset
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">3. How we use data</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Provide and secure your private dashboard</li>
            <li>Send verification, password reset, and welcome emails</li>
            <li>Calculate job search analytics from records you create</li>
            <li>Enforce ownership checks so users cannot access each other’s data</li>
            <li>Power optional AI features later — only on your structured JobFlow entities</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">4. Sharing</h2>
          <p>
            We use infrastructure providers (database hosting, email delivery such as Resend, app
            hosting) strictly to operate the service. We do not share your applications with
            employers or third-party recruiters through JobFlow. Credentials auth is email/password
            only — no Google or GitHub login data is collected.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">5. Retention & deletion</h2>
          <p>
            Account and workspace data persist while your account is active. Soft-deletion may be
            used internally before hard removal. You may request account deletion; we will remove or
            anonymize personal data subject to legal retention requirements (for example security
            logs).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">6. Security</h2>
          <p>
            Passwords are stored hashed. Sessions use Auth.js JWT strategy. Protected routes are
            gated server-side. Sensitive APIs apply rate limits and validation. No authentication
            secrets are exposed to the browser bundle.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">7. Your choices</h2>
          <p>
            You can update profile fields in settings (as features ship), reset your password, and
            contact us to ask about export or deletion. For product questions, use the{' '}
            <Link href="/contact" className="font-semibold text-primary-700 hover:underline">
              Contact
            </Link>{' '}
            page.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-h2 font-semibold text-neutral-900">8. Changes</h2>
          <p>
            We may update this Privacy Policy. The “Last updated” date at the top will change when
            we do. Continued use means you acknowledge the revised policy.
          </p>
        </section>
      </div>
      </div>
      </div>
    </main>
  )
}
