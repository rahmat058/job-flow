'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/layout/logo'
import { useUserInitials } from '@/hooks/use-user-initials'
import { cn } from '@/lib/utils/cn'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setMobileNavOpen, toggleMobileNav } from '@/store/slices/ui-slice'

const NAV = [
  { href: '/#categories', label: 'Find roles', match: 'categories' },
  { href: '/#companies', label: 'Companies', match: 'companies' },
  { href: '/about', label: 'About', match: '/about' },
  { href: '/contact', label: 'Contact', match: '/contact' },
] as const

function isActive(pathname: string, match: string) {
  if (match.startsWith('/')) return pathname === match
  return false
}

export type SiteHeaderUser = {
  name: string
  image?: string | null
}

function UserAvatar({ name, image }: SiteHeaderUser) {
  const initials = useUserInitials(name)

  return (
    <Link
      href="/settings/profile"
      className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-primary-100 transition-opacity hover:opacity-90"
      aria-label={`${name} — open profile`}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="size-full object-cover" />
      ) : (
        <span className="text-xsmall font-bold text-primary-700">{initials}</span>
      )}
    </Link>
  )
}

export function SiteHeader({ user }: { user?: SiteHeaderUser | null }) {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const open = useAppSelector((s) => s.ui.mobileNavOpen)
  const signedIn = Boolean(user)

  function closeNav() {
    dispatch(setMobileNavOpen(false))
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          'mx-auto max-w-6xl border border-neutral-200/70 bg-surface/95 shadow-level-3 backdrop-blur-md transition-shadow',
          open ? 'rounded-3xl' : 'rounded-full',
        )}>
        <div className="flex h-14 items-center justify-between gap-3 px-3 sm:h-16 sm:gap-4 sm:px-5">
          <Logo size="sm" />

          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
            {NAV.map((item) => {
              const highlight = isActive(pathname, item.match)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'cursor-pointer rounded-full px-3.5 py-2 text-body font-medium transition-colors',
                    highlight
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900',
                  )}>
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {signedIn && user ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary-700 px-4 text-small font-semibold text-white shadow-level-1 transition-all hover:bg-[#117560] hover:shadow-level-2">
                  Dashboard
                </Link>
                <UserAvatar name={user.name} image={user.image} />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 cursor-pointer items-center rounded-full px-4 text-small font-semibold text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900">
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary-700 px-4 text-small font-semibold text-white shadow-level-1 transition-all hover:bg-[#117560] hover:shadow-level-2">
                  Get started
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {signedIn && user ? <UserAvatar name={user.name} image={user.image} /> : null}
            <button
              type="button"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-surface text-neutral-700 hover:bg-neutral-100"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => dispatch(toggleMobileNav())}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="border-t border-neutral-200 px-3 py-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeNav}
                  className={cn(
                    'cursor-pointer rounded-xl px-3 py-2.5 text-body font-medium',
                    isActive(pathname, item.match)
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-neutral-700 hover:bg-neutral-100',
                  )}>
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-neutral-200 pt-3">
                {signedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={closeNav}
                    className="cursor-pointer rounded-xl bg-primary-700 px-3 py-2.5 text-center text-body font-semibold text-white">
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={closeNav}
                      className="cursor-pointer rounded-xl px-3 py-2.5 text-center text-body font-semibold text-neutral-700 hover:bg-neutral-100">
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={closeNav}
                      className="cursor-pointer rounded-xl bg-primary-700 px-3 py-2.5 text-center text-body font-semibold text-white">
                      Get started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  )
}
