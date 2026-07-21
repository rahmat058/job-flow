import Image from 'next/image'
import Link from 'next/link'
import { Logo } from '@/components/layout/logo'
import { unsplash } from '@/lib/media/unsplash'

const PRODUCT = [
  { href: '/#categories', label: 'Find roles' },
  { href: '/#companies', label: 'Companies' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

const ACCOUNT = [
  { href: '/register', label: 'Create account' },
  { href: '/login', label: 'Sign in' },
] as const

const LEGAL = [
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
] as const

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-neutral-200 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo size="lg" />
          <p className="mt-4 max-w-sm text-body text-neutral-600">
            An intelligent workspace for managing and analyzing your job search — pipeline,
            companies, interviews, tasks, and analytics in one private dashboard.
          </p>
          <div className="mt-5 flex items-center -space-x-2.5">
            {unsplash.companyMarks.slice(0, 4).map((src) => (
              <span
                key={src}
                className="relative size-9 overflow-hidden rounded-full border-2 border-surface shadow-level-1 ring-1 ring-neutral-100">
                <Image src={src} alt="" fill className="object-cover" sizes="36px" aria-hidden />
              </span>
            ))}
            <span className="pl-4 text-small font-medium text-neutral-500">Trusted by seekers</span>
          </div>
        </div>

        <div>
          <p className="text-xsmall font-semibold tracking-[0.12em] text-neutral-500 uppercase">
            Explore
          </p>
          <ul className="mt-3 space-y-2.5">
            {PRODUCT.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="cursor-pointer text-body text-neutral-700 transition-colors hover:text-primary-700">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xsmall font-semibold tracking-[0.12em] text-neutral-500 uppercase">
            Account
          </p>
          <ul className="mt-3 space-y-2.5">
            {ACCOUNT.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="cursor-pointer text-body text-neutral-700 transition-colors hover:text-primary-700">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xsmall font-semibold tracking-[0.12em] text-neutral-500 uppercase">
            Legal
          </p>
          <ul className="mt-3 space-y-2.5">
            {LEGAL.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="cursor-pointer text-body text-neutral-700 transition-colors hover:text-primary-700">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200 bg-background/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-small text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} JobFlow. Built for serious job seekers.</p>
          <p>Credentials-only auth · Your workspace stays private.</p>
        </div>
      </div>
    </footer>
  )
}
