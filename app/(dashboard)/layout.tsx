import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/dashboard/app-header'
import { AppSidebar } from '@/components/dashboard/app-sidebar'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { syncUserNotifications } from '@/lib/services/notification-sync.service'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/dashboard')

  let notifications: {
    id: string
    title: string
    body: string | null
    href: string | null
    isRead: boolean
    createdAt: Date
  }[] = []

  try {
    await syncUserNotifications(user.id)
    notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        title: true,
        body: true,
        href: true,
        isRead: true,
        createdAt: true,
      },
    })
  } catch (error) {
    console.error('[dashboard] notifications load failed', error)
  }

  return (
    <div className="bg-background flex min-h-full flex-1">
      <div className="sticky top-0 hidden h-screen md:block">
        <AppSidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          userName={user.name?.trim() || 'JobFlow user'}
          userImage={user.image}
          notifications={notifications.map((n) => ({
            ...n,
            createdAt: n.createdAt.toISOString(),
          }))}
        />
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  )
}
