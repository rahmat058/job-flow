import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CalendarView } from '@/components/calendar/calendar-view'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { requireSessionUser } from '@/lib/auth'
import {
  listCalendarEvents,
  monthRange,
  weekRange,
} from '@/lib/services/calendar.service'

export const metadata: Metadata = { title: 'Calendar · JobFlow' }

function parseAnchor(raw?: string) {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(`${raw}T12:00:00.000Z`)
  }
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12))
}

function buildMonthCells(rangeStart: Date, rangeEnd: Date) {
  const cells: string[] = []
  const cur = new Date(rangeStart)
  while (cur <= rangeEnd) {
    cells.push(cur.toISOString().slice(0, 10))
    cur.setUTCDate(cur.getUTCDate() + 1)
  }
  return cells
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/calendar')

  const params = await searchParams
  const viewRaw = typeof params.view === 'string' ? params.view : 'month'
  const view = viewRaw === 'week' || viewRaw === 'agenda' ? viewRaw : 'month'
  const anchor = parseAnchor(typeof params.date === 'string' ? params.date : undefined)

  let rangeStart: Date
  let rangeEnd: Date
  let cells: string[] = []

  if (view === 'week') {
    const range = weekRange(anchor)
    rangeStart = range.rangeStart
    rangeEnd = range.rangeEnd
    cells = buildMonthCells(rangeStart, rangeEnd)
  } else if (view === 'agenda') {
    rangeStart = new Date(anchor)
    rangeStart.setUTCHours(0, 0, 0, 0)
    rangeEnd = new Date(rangeStart)
    rangeEnd.setUTCDate(rangeEnd.getUTCDate() + 21)
    rangeEnd.setUTCHours(23, 59, 59, 999)
  } else {
    const range = monthRange(anchor)
    rangeStart = range.rangeStart
    rangeEnd = range.rangeEnd
    cells = buildMonthCells(rangeStart, rangeEnd)
  }

  const events = await listCalendarEvents(user.id, rangeStart, rangeEnd)

  return (
    <DashboardPageShell
      title="Calendar"
      description="Interviews, tasks, closing deadlines, and reminders in one place.">
      <CalendarView
        view={view}
        anchor={anchor.toISOString()}
        cells={cells}
        events={events.map((e) => ({
          ...e,
          startsAt: e.startsAt.toISOString(),
          endsAt: e.endsAt?.toISOString() ?? null,
        }))}
      />
    </DashboardPageShell>
  )
}
