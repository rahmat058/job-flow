'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  CheckSquare,
  Contact,
  FileText,
  Kanban,
  LayoutDashboard,
  Mail,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { useDebounce } from '@/hooks/use-debounce'
import { useIsClient } from '@/hooks/use-is-client'
import { apiFetch } from '@/lib/api/client'
import type { SearchHit } from '@/lib/search/types'
import { cn } from '@/lib/utils/cn'

type CommandItem = {
  id: string
  label: string
  hint?: string
  href: string
  group: string
  icon: React.ReactNode
}

const COMMANDS: CommandItem[] = [
  { id: 'dash', label: 'Dashboard', href: '/dashboard', group: 'Go to', icon: <LayoutDashboard className="size-4" /> },
  { id: 'apps', label: 'Applications', href: '/applications', group: 'Go to', icon: <Briefcase className="size-4" /> },
  { id: 'pipe', label: 'Pipeline', href: '/pipeline', group: 'Go to', icon: <Kanban className="size-4" /> },
  { id: 'cal', label: 'Calendar', href: '/calendar', group: 'Go to', icon: <Calendar className="size-4" /> },
  { id: 'co', label: 'Companies', href: '/companies', group: 'Go to', icon: <Building2 className="size-4" /> },
  { id: 'ct', label: 'Contacts', href: '/contacts', group: 'Go to', icon: <Contact className="size-4" /> },
  { id: 'skills', label: 'Skills', href: '/skills', group: 'Go to', icon: <Sparkles className="size-4" /> },
  { id: 'resume', label: 'Resumes', href: '/resumes', group: 'Go to', icon: <FileText className="size-4" /> },
  { id: 'cl', label: 'Cover letters', href: '/cover-letters', group: 'Go to', icon: <Mail className="size-4" /> },
  { id: 'tasks', label: 'Tasks', href: '/tasks', group: 'Go to', icon: <CheckSquare className="size-4" /> },
  {
    id: 'interviews',
    label: 'Interviews',
    href: '/interviews',
    group: 'Go to',
    icon: <CalendarDays className="size-4" />,
  },
  { id: 'goals', label: 'Goals', href: '/goals', group: 'Go to', icon: <Target className="size-4" /> },
  { id: 'analytics', label: 'Analytics', href: '/analytics', group: 'Go to', icon: <BarChart3 className="size-4" /> },
  { id: 'search', label: 'Search', href: '/search', group: 'Go to', icon: <Search className="size-4" /> },
  { id: 'settings', label: 'Settings', href: '/settings', group: 'Go to', icon: <Settings className="size-4" /> },
  {
    id: 'new-app',
    label: 'New application',
    href: '/applications/new',
    group: 'Create',
    icon: <Plus className="size-4" />,
  },
  {
    id: 'new-company',
    label: 'New company',
    href: '/companies/new',
    group: 'Create',
    icon: <Plus className="size-4" />,
  },
  {
    id: 'new-contact',
    label: 'New contact',
    href: '/contacts/new',
    group: 'Create',
    icon: <Plus className="size-4" />,
  },
  { id: 'new-task', label: 'New task', href: '/tasks/new', group: 'Create', icon: <Plus className="size-4" /> },
  {
    id: 'new-interview',
    label: 'New interview',
    href: '/interviews/new',
    group: 'Create',
    icon: <Plus className="size-4" />,
  },
  { id: 'import', label: 'Import CSV', href: '/import', group: 'Data', icon: <FileText className="size-4" /> },
  { id: 'export', label: 'Export data', href: '/export', group: 'Data', icon: <FileText className="size-4" /> },
]

const HIT_ICON: Record<SearchHit['type'], React.ReactNode> = {
  application: <Briefcase className="size-4" />,
  company: <Building2 className="size-4" />,
  contact: <Contact className="size-4" />,
  note: <FileText className="size-4" />,
  skill: <Sparkles className="size-4" />,
  interview: <CalendarDays className="size-4" />,
  task: <CheckSquare className="size-4" />,
}

export function CommandMenu() {
  const router = useRouter()
  const isClient = useIsClient()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [hits, setHits] = useState<SearchHit[]>([])
  const debouncedQuery = useDebounce(query, 250)
  const searchKey = debouncedQuery.trim().length >= 2 ? debouncedQuery.trim() : ''

  const commandMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return COMMANDS
    return COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q))
  }, [query])

  const searchItems: CommandItem[] = useMemo(
    () =>
      hits.map((hit) => ({
        id: `hit-${hit.type}-${hit.id}`,
        label: hit.title,
        hint: hit.subtitle,
        href: hit.href,
        group: hit.type.charAt(0).toUpperCase() + hit.type.slice(1),
        icon: HIT_ICON[hit.type],
      })),
    [hits],
  )

  const filtered = useMemo(() => {
    if (query.trim().length >= 2) {
      return [...searchItems, ...commandMatches]
    }
    return commandMatches
  }, [commandMatches, query, searchItems])

  const safeActive = filtered.length === 0 ? 0 : Math.min(active, filtered.length - 1)

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActive(0)
    setHits([])
  }, [])

  const run = useCallback(
    (item: CommandItem) => {
      close()
      router.push(item.href)
    },
    [close, router],
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((v) => !v)
      }
    }
    function onOpen() {
      setOpen(true)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('jobflow:open-command-menu', onOpen)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('jobflow:open-command-menu', onOpen)
    }
  }, [])

  useEffect(() => {
    if (!open || !searchKey) return
    let cancelled = false
    void apiFetch<SearchHit[]>(`/api/search?q=${encodeURIComponent(searchKey)}`).then((result) => {
      if (cancelled) return
      if (result.ok) setHits(result.data)
      else setHits([])
    })
    return () => {
      cancelled = true
    }
  }, [searchKey, open])

  if (!isClient || !open) return null

  return createPortal(
    <div className="fixed inset-0 z-120 flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close command menu"
        className="absolute inset-0 bg-neutral-900/40"
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="shadow-level-4 relative w-full max-w-lg overflow-hidden rounded-md border border-neutral-200 bg-white">
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3">
          <Search className="size-4 text-neutral-400" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
              if (e.target.value.trim().length < 2) setHits([])
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((i) => Math.max(i - 1, 0))
              }
              if (e.key === 'Enter' && filtered[safeActive]) run(filtered[safeActive])
            }}
            placeholder="Search workspace or jump to a page…"
            className="text-body h-12 w-full bg-transparent text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <kbd className="text-xsmall rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-semibold text-neutral-500">
            esc
          </kbd>
        </div>
        <ul className="max-h-80 overflow-auto p-1">
          {filtered.length === 0 ? (
            <li className="text-small px-3 py-6 text-center text-neutral-500">No matches</li>
          ) : (
            filtered.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => run(item)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors',
                    index === safeActive ? 'bg-primary-100 text-primary-700' : 'text-neutral-800 hover:bg-neutral-50',
                  )}>
                  <span className="text-neutral-500">{item.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{item.label}</span>
                    {item.hint ? <span className="text-xsmall line-clamp-1 text-neutral-500">{item.hint}</span> : null}
                  </span>
                  <span className="text-xsmall text-neutral-500">{item.group}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>,
    document.body,
  )
}
