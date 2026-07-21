import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { NotificationsCenter } from '@/components/notifications/notifications-center'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { requireSessionUser } from '@/lib/auth'
import { listNotifications } from '@/lib/services/notifications.service'
import { syncUserNotifications } from '@/lib/services/notification-sync.service'

export const metadata: Metadata = { title: 'Notifications · JobFlow' }

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/notifications')

  await syncUserNotifications(user.id)

  const params = await searchParams
  const unreadOnly = params.unread === '1'
  const listed = await listNotifications(user.id, { unreadOnly, take: 50 })

  return (
    <DashboardPageShell
      title="Notifications"
      description="Reminders, interviews, deadlines, follow-ups, and system alerts.">
      <NotificationsCenter
        unreadCount={listed.unreadCount}
        items={listed.rows.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          body: n.body,
          href: n.href,
          isRead: n.isRead,
          createdAt: n.createdAt.toISOString(),
        }))}
      />
    </DashboardPageShell>
  )
}
