'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from '@/actions/notification.actions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useActionToast } from '@/hooks/use-action-toast'
import { cn } from '@/lib/utils/cn'

export type NotificationDTO = {
  id: string
  type: string
  title: string
  body: string | null
  href: string | null
  isRead: boolean
  createdAt: string
}

function typeBadge(type: string) {
  const map: Record<string, 'applied' | 'interview' | 'screening' | 'rejected' | 'industry'> = {
    REMINDER: 'screening',
    INTERVIEW: 'interview',
    DEADLINE: 'rejected',
    FOLLOW_UP: 'applied',
    SYSTEM: 'industry',
  }
  return map[type] ?? 'industry'
}

export function NotificationsCenter({
  items,
  unreadCount,
}: {
  items: NotificationDTO[]
  unreadCount: number
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()

  async function markOne(id: string) {
    await runAsync(() => markNotificationReadAction(id), {
      successMessage: 'Marked as read.',
      onSuccess: () => router.refresh(),
    })
  }

  async function markAll() {
    await runAsync(() => markAllNotificationsReadAction(), {
      successMessage: 'All marked as read.',
      onSuccess: () => router.refresh(),
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small text-neutral-500">
          {unreadCount > 0 ? `${unreadCount} unread` : 'You’re all caught up'}
        </p>
        {unreadCount > 0 ? (
          <Button type="button" variant="secondary" size="sm" disabled={pending} onClick={markAll}>
            Mark all read
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-md border border-neutral-200 bg-white p-8 text-center shadow-level-1">
          <p className="text-body font-semibold text-neutral-900">No notifications</p>
          <p className="text-small mt-1 text-neutral-500">
            Reminders, interviews, deadlines, and follow-ups will land here.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const inner = (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status={typeBadge(item.type)}>{item.type.replaceAll('_', ' ')}</Badge>
                  {!item.isRead ? (
                    <span className="bg-coral-600 size-1.5 rounded-full" aria-label="Unread" />
                  ) : null}
                  <span className="text-xsmall text-neutral-500">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className="mt-1 font-semibold text-neutral-900">{item.title}</p>
                {item.body ? (
                  <p className="text-small mt-0.5 text-neutral-600">{item.body}</p>
                ) : null}
              </>
            )

            return (
              <li
                key={item.id}
                className={cn(
                  'rounded-md border bg-white p-4 shadow-level-1',
                  item.isRead ? 'border-neutral-200' : 'border-primary-200 bg-primary-100/20',
                )}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="block"
                    onClick={() => {
                      if (!item.isRead) void markOne(item.id)
                    }}>
                    {inner}
                  </Link>
                ) : (
                  <div>{inner}</div>
                )}
                {!item.isRead ? (
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="tertiary"
                      size="sm"
                      disabled={pending}
                      onClick={() => markOne(item.id)}>
                      Mark read
                    </Button>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
