'use client'

import { signOutAction } from '@/actions/auth.actions'
import { useUserInitials } from '@/hooks/use-user-initials'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { ChevronDown, Home, LayoutDashboard, LogOut, Settings, UserRound } from 'lucide-react'
import { selectAccountMenuOpen, setAccountMenuOpen } from '@/store/slices/workspace-ui-slice'
import { DropdownLink, DropdownMenu, DropdownSeparator } from '@/components/ui/dropdown-menu'

export function AccountMenu({ userName, userImage }: { userName: string; userImage?: string | null }) {
  const initials = useUserInitials(userName)
  const dispatch = useAppDispatch()
  const open = useAppSelector(selectAccountMenuOpen)

  return (
    <DropdownMenu
      label="Account menu"
      open={open}
      onOpenChange={(next) => dispatch(setAccountMenuOpen(next))}
      trigger={
        <span className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-neutral-100">
          {userImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={userImage} alt="" className="size-8 rounded-full object-cover" />
          ) : (
            <span className="bg-primary-100 text-xsmall text-primary-700 inline-flex size-8 items-center justify-center rounded-full font-bold">
              {initials}
            </span>
          )}
          <span className="text-body hidden font-semibold text-neutral-800 sm:inline">{userName}</span>
          <ChevronDown className="size-4 text-neutral-500" aria-hidden />
        </span>
      }>
      <DropdownLink href="/">
        <Home className="size-4 text-neutral-500" aria-hidden />
        Homepage
      </DropdownLink>
      <DropdownLink href="/dashboard">
        <LayoutDashboard className="size-4 text-neutral-500" aria-hidden />
        Dashboard
      </DropdownLink>
      <DropdownLink href="/settings/profile">
        <UserRound className="size-4 text-neutral-500" aria-hidden />
        Profile
      </DropdownLink>
      <DropdownLink href="/settings">
        <Settings className="size-4 text-neutral-500" aria-hidden />
        Application settings
      </DropdownLink>
      <DropdownSeparator />
      <form action={signOutAction}>
        <button
          type="submit"
          role="menuitem"
          className="text-body text-coral-600 hover:bg-coral-100 flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left transition-colors">
          <LogOut className="size-4" aria-hidden />
          Log out
        </button>
      </form>
    </DropdownMenu>
  )
}
