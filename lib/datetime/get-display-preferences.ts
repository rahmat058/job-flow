import 'server-only'

import { cache } from 'react'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { normalizeDisplayPreferences, type DisplayPreferences } from '@/lib/datetime/formats'

export const getDisplayPreferences = cache(async (userId: string): Promise<DisplayPreferences> => {
  const user = await prisma.user.findFirst({
    where: { id: userId, ...NOT_DELETED },
    select: { timezone: true, dateFormat: true, timeFormat: true },
  })
  return normalizeDisplayPreferences(user)
})
