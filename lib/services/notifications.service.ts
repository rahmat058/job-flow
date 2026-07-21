import 'server-only'

import { revalidatePath } from 'next/cache'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { fail, ok, type ServiceResult } from '@/lib/services/result'

function revalidateNotificationPaths() {
  revalidatePath('/notifications')
  revalidatePath('/dashboard')
}

export async function listNotifications(
  userId: string,
  options: { unreadOnly?: boolean; skip?: number; take?: number } = {},
) {
  const where = {
    userId,
    ...(options.unreadOnly ? { isRead: false } : {}),
  }

  const [total, unreadCount, rows] = await Promise.all([
    prisma.notification.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.notification.count(
      accelerateArgs({ where: { userId, isRead: false } }, USER_DATA_CACHE),
    ),
    prisma.notification.findMany(
      accelerateArgs(
        {
          where,
          orderBy: { createdAt: 'desc' as const },
          skip: options.skip ?? 0,
          take: options.take,
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  return { rows, total, unreadCount }
}

export async function markNotificationRead(
  userId: string,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.notification.findFirst({ where: { id, userId } })
  if (!existing) return fail('Notification not found.', 404)

  if (!existing.isRead) {
    await prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    })
  }

  revalidateNotificationPaths()
  return ok({ id }, 'Marked as read.')
}

export async function markAllNotificationsRead(userId: string): Promise<ServiceResult<{ count: number }>> {
  const result = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  })

  revalidateNotificationPaths()
  return ok({ count: result.count }, 'All notifications marked as read.')
}
