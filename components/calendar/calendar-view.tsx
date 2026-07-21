'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'

export type CalendarEventDTO = {
  id: string
  kind: 'interview' | 'task' | 'deadline' | 'reminder'
  title: string
  startsAt: string
  endsAt: string | null
  href: string
  meta?: string | null
}

const KIND_STYLES: Record<CalendarEventDTO['kind'], string> = {
  interview: 'bg-[#EDE9FE] text-purple border-purple/20',
  task: 'bg-primary-100 text-primary-700 border-primary-200',
  deadline: 'bg-coral-100 text-coral-600 border-coral-100',
  reminder: 'bg-tan-100 text-neutral-800 border-tan-400',
}

function utcDateKey(iso: string) {
  const d = new Date(iso)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}

function formatMonthTitle(anchorIso: string) {
  const d = new Date(anchorIso)
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function shiftAnchor(anchorIso: string, view: string, delta: number) {
  const d = new Date(anchorIso)
  if (view === 'week') d.setUTCDate(d.getUTCDate() + delta * 7)
  else if (view === 'agenda') d.setUTCDate(d.getUTCDate() + delta * 14)
  else d.setUTCMonth(d.getUTCMonth() + delta)
  return d.toISOString().slice(0, 10)
}

export function CalendarView({
  view,
  anchor,
  events,
  cells,
}: {
  view: 'month' | 'week' | 'agenda'
  anchor: string
  events: CalendarEventDTO[]
  /** UTC date keys for month/week grid (YYYY-MM-DD). */
  cells: string[]
}) {
  const router = useRouter()
  const byDay = new Map<string, CalendarEventDTO[]>()
  for (const event of events) {
    const key = utcDateKey(event.startsAt)
    const list = byDay.get(key) ?? []
    list.push(event)
    byDay.set(key, list)
  }

  function go(nextView: string, nextAnchor?: string) {
    const params = new URLSearchParams()
    params.set('view', nextView)
    params.set('date', nextAnchor ?? anchor.slice(0, 10))
    router.push(`/calendar?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="tertiary"
            size="icon"
            aria-label="Previous"
            onClick={() => go(view, shiftAnchor(anchor, view, -1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="min-w-[10rem] text-center text-body font-semibold text-neutral-900">
            {view === 'agenda' ? 'Upcoming agenda' : formatMonthTitle(anchor)}
          </h2>
          <Button
            type="button"
            variant="tertiary"
            size="icon"
            aria-label="Next"
            onClick={() => go(view, shiftAnchor(anchor, view, 1))}>
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => go(view, new Date().toISOString().slice(0, 10))}>
            Today
          </Button>
        </div>
        <div className="flex rounded-md border border-neutral-200 bg-white p-0.5 shadow-level-1">
          {(['month', 'week', 'agenda'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => go(v)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 text-small font-semibold capitalize transition-colors',
                view === v
                  ? 'bg-primary-700 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100',
              )}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xsmall">
        {(Object.keys(KIND_STYLES) as CalendarEventDTO['kind'][]).map((kind) => (
          <span
            key={kind}
            className={cn('rounded-md border px-2 py-0.5 font-semibold capitalize', KIND_STYLES[kind])}>
            {kind}
          </span>
        ))}
      </div>

      {view === 'agenda' ? (
        <AgendaList events={events} />
      ) : (
        <div className="overflow-hidden rounded-md border border-neutral-200 bg-white shadow-level-1">
          <div className="grid grid-cols-7 border-b border-neutral-200 bg-neutral-50 text-center text-xsmall font-semibold text-neutral-500 uppercase">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="px-1 py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((day) => {
              const dayEvents = byDay.get(day) ?? []
              const inMonth = day.slice(0, 7) === anchor.slice(0, 7)
              const isToday = day === new Date().toISOString().slice(0, 10)
              return (
                <div
                  key={day}
                  className={cn(
                    'min-h-[6.5rem] border-r border-b border-neutral-100 p-1.5',
                    !inMonth && view === 'month' && 'bg-neutral-50/70',
                  )}>
                  <p
                    className={cn(
                      'text-xsmall mb-1 font-semibold',
                      isToday
                        ? 'inline-flex size-6 items-center justify-center rounded-full bg-primary-700 text-white'
                        : 'text-neutral-600',
                    )}>
                    {Number(day.slice(8, 10))}
                  </p>
                  <ul className="space-y-0.5">
                    {dayEvents.slice(0, view === 'week' ? 8 : 3).map((event) => (
                      <li key={event.id}>
                        <Link
                          href={event.href}
                          className={cn(
                            'block truncate rounded border px-1 py-0.5 text-[10px] font-semibold leading-tight',
                            KIND_STYLES[event.kind],
                          )}
                          title={event.title}>
                          {event.title}
                        </Link>
                      </li>
                    ))}
                    {dayEvents.length > (view === 'week' ? 8 : 3) ? (
                      <li className="text-[10px] font-medium text-neutral-500">
                        +{dayEvents.length - (view === 'week' ? 8 : 3)} more
                      </li>
                    ) : null}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function AgendaList({ events }: { events: CalendarEventDTO[] }) {
  if (events.length === 0) {
    return (
      <div className="rounded-md border border-neutral-200 bg-white p-8 text-center shadow-level-1">
        <p className="text-body font-semibold text-neutral-900">Nothing scheduled</p>
        <p className="text-small mt-1 text-neutral-500">
          Interviews, task due dates, closing deadlines, and reminders appear here.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <ButtonLink href="/interviews/new" variant="secondary" size="sm">
            Schedule interview
          </ButtonLink>
          <ButtonLink href="/tasks/new" variant="secondary" size="sm">
            Add task
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={event.href}
            className="flex items-start gap-3 rounded-md border border-neutral-200 bg-white p-3 shadow-level-1 transition-colors hover:border-primary-200 hover:bg-primary-100/30">
            <span
              className={cn(
                'mt-0.5 shrink-0 rounded-md border px-2 py-0.5 text-xsmall font-semibold capitalize',
                KIND_STYLES[event.kind],
              )}>
              {event.kind}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-neutral-900">{event.title}</span>
              {event.meta ? (
                <span className="text-small block text-neutral-500">{event.meta}</span>
              ) : null}
              <span className="text-xsmall mt-1 block text-neutral-500">
                {new Date(event.startsAt).toLocaleString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone: 'UTC',
                })}{' '}
                UTC
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
