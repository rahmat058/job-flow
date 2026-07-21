'use client'

import { AccountMenu } from '@/components/dashboard/account-menu'
import { CommandMenu } from '@/components/dashboard/command-menu'
import { HeaderSearch } from '@/components/dashboard/header-search'
import {
  NotificationsMenu,
  type HeaderNotification,
} from '@/components/dashboard/notifications-menu'

export function AppHeader({
  userName,
  userImage,
  notifications = [],
}: {
  userName: string
  userImage?: string | null
  notifications?: HeaderNotification[]
}) {
  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
      <div className="flex h-14 items-center gap-3 rounded-md border border-neutral-200 bg-surface px-3 shadow-level-1 sm:h-16 sm:gap-4 sm:px-4">
        <div className="mx-auto flex w-full max-w-5xl flex-1 items-center gap-3">
          <div className="w-full max-w-xl">
            <HeaderSearch />
          </div>
          <button
            type="button"
            onClick={() => {
              document.dispatchEvent(new Event('jobflow:open-command-menu'))
            }}
            className="text-xsmall hidden h-10 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-3 font-semibold text-neutral-500 transition-colors hover:bg-neutral-100 sm:inline-flex"
            aria-label="Open command menu">
            <kbd>⌘</kbd>
            <kbd>K</kbd>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NotificationsMenu items={notifications} />
          <AccountMenu userName={userName} userImage={userImage} />
        </div>
      </div>
      <CommandMenu />
    </header>
  )
}
