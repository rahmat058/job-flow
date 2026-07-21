import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { EmptyState } from '@/components/ui/empty-state'
import { requireSessionUser } from '@/lib/auth'
import type { SearchHit } from '@/lib/search/types'
import { globalSearch } from '@/lib/services/search.service'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Briefcase, Building2, CheckSquare, Contact, FileText, CalendarDays, Sparkles } from 'lucide-react'

export const metadata: Metadata = { title: 'Search · JobFlow' }

const TYPE_ICON: Record<SearchHit['type'], typeof Briefcase> = {
  application: Briefcase,
  company: Building2,
  contact: Contact,
  note: FileText,
  skill: Sparkles,
  interview: CalendarDays,
  task: CheckSquare,
}

const TYPE_LABEL: Record<SearchHit['type'], string> = {
  application: 'Application',
  company: 'Company',
  contact: 'Contact',
  note: 'Note',
  skill: 'Skill',
  interview: 'Interview',
  task: 'Task',
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/search')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : ''
  const hits = q.length >= 2 ? await globalSearch(user.id, q) : []

  const grouped = hits.reduce<Record<string, SearchHit[]>>((acc, hit) => {
    ;(acc[hit.type] ??= []).push(hit)
    return acc
  }, {})

  return (
    <DashboardPageShell
      title="Search"
      description={
        q
          ? `Results for “${q}” across applications, companies, contacts, notes, and more.`
          : 'Search applications, companies, contacts, notes, skills, interviews, and tasks.'
      }>
      {!q || q.length < 2 ? (
        <EmptyState
          title="Type at least 2 characters"
          description="Use the header search or ⌘K to find anything in your workspace."
        />
      ) : hits.length === 0 ? (
        <EmptyState title="No matches" description="Try a different company name, skill, job title, or note keyword." />
      ) : (
        <div className="space-y-6">
          {(Object.keys(grouped) as SearchHit['type'][]).map((type) => {
            const Icon = TYPE_ICON[type]
            const rows = grouped[type] ?? []
            return (
              <section key={type}>
                <h2 className="text-small mb-2 font-semibold text-neutral-500 uppercase">{TYPE_LABEL[type]}</h2>
                <ul className="shadow-level-1 divide-y divide-neutral-200 overflow-hidden rounded-md border border-neutral-200 bg-white">
                  {rows.map((hit) => (
                    <li key={`${hit.type}-${hit.id}`}>
                      <Link
                        href={hit.href}
                        className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-neutral-50">
                        <span className="bg-primary-100 text-primary-700 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                          <Icon className="size-3.5" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold text-neutral-900">{hit.title}</span>
                          {hit.subtitle ? (
                            <span className="text-small line-clamp-1 text-neutral-500">{hit.subtitle}</span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </DashboardPageShell>
  )
}
