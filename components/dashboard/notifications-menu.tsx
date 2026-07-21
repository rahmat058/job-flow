'use client'

import { Bell } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils/cn'

export type HeaderNotification = {
  id: string
  title: string
  body: string | null
  href: string | null
  isRead: boolean
  createdAt: string
}

export function NotificationsMenu({ items }: { items: HeaderNotification[] }) {
  const unread = items.filter((item) => !item.isRead).length

  return (
    <DropdownMenu
      label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
      align="right"
      menuClassName="w-80 p-0"
      trigger={
        <span className="relative inline-flex size-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800">
          <Bell className="size-4" aria-hidden />
          {unread > 0 ? (
            <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-600 px-1 text-[9px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </span>
      }>
      <div className="flex items-start justify-between gap-2 border-b border-neutral-200 px-3 py-2.5">
        <div>
          <p className="text-small font-semibold text-neutral-900">Notifications</p>
          <p className="text-xsmall text-neutral-500">
            {unread > 0 ? `${unread} unread` : 'You’re all caught up'}
          </p>
        </div>
        <Link
          href="/notifications"
          className="text-xsmall font-semibold text-primary-700 hover:underline">
          View all
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="px-3 py-8 text-center">
          <p className="text-body font-medium text-neutral-800">No notifications yet</p>
          <p className="mt-1 text-small text-neutral-500">
            Reminders and interview alerts will show up here.
          </p>
        </div>
      ) : (
        <ul className="max-h-72 overflow-auto py-1">
          {items.map((item) => {
            const content = (
              <>
                <span className="flex items-start gap-2">
                  <span
                    className={cn(
                      'mt-1.5 size-1.5 shrink-0 rounded-full',
                      item.isRead ? 'bg-transparent' : 'bg-coral-600',
                    )}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-small font-semibold text-neutral-900">
                      {item.title}
                    </span>
                    {item.body ? (
                      <span className="mt-0.5 line-clamp-2 block text-xsmall text-neutral-600">
                        {item.body}
                      </span>
                    ) : null}
                    <span className="mt-1 block text-xsmall text-neutral-500">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </span>
                  </span>
                </span>
              </>
            )

            return (
              <li key={item.id}>
                {item.href ? (
                  <Link
                    href={item.href}
                    role="menuitem"
                    className="block px-3 py-2.5 transition-colors hover:bg-neutral-100">
                    {content}
                  </Link>
                ) : (
                  <div role="menuitem" className="px-3 py-2.5">
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </DropdownMenu>
  )
}
