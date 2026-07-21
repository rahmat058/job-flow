'use client'

import { useRouter } from 'next/navigation'
import { Bookmark, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { createSavedViewAction, deleteSavedViewAction } from '@/actions/saved-view.actions'
import { Button, ButtonLink } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useActionToast } from '@/hooks/use-action-toast'
import { filtersToSearchParams } from '@/lib/saved-views/filters'
import type { ApplicationListFilters } from '@/lib/services/applications.service'

export type SavedViewDTO = {
  id: string
  name: string
  filters: unknown
  isDefault: boolean
}

function compactFilters(filters: ApplicationListFilters) {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === 'string' && value.trim()) out[key] = value.trim()
  }
  return out
}

export function SavedViewsBar({
  views,
  currentFilters,
}: {
  views: SavedViewDTO[]
  currentFilters: ApplicationListFilters
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)

  async function save() {
    if (!name.trim()) return
    await runAsync(
      () =>
        createSavedViewAction({
          name: name.trim(),
          filters: compactFilters(currentFilters),
        }),
      {
        successMessage: 'View saved.',
        onSuccess: () => {
          setName('')
          setOpen(false)
          router.refresh()
        },
      },
    )
  }

  async function remove(id: string) {
    await runAsync(() => deleteSavedViewAction(id), {
      successMessage: 'View deleted.',
      onSuccess: () => router.refresh(),
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xsmall font-semibold text-neutral-500 uppercase">Saved views</span>
      {views.length === 0 ? (
        <span className="text-small text-neutral-500">None yet</span>
      ) : (
        views.map((view) => (
          <span key={view.id} className="inline-flex items-center gap-0.5">
            <ButtonLink href={filtersToSearchParams(view.filters)} variant="secondary" size="sm" className="rounded-md">
              {view.name}
            </ButtonLink>
            <Button
              type="button"
              variant="tertiary"
              size="icon"
              className="hover:text-error size-7 text-neutral-400"
              disabled={pending}
              aria-label={`Delete ${view.name}`}
              onClick={() => remove(view.id)}>
              <Trash2 className="size-3.5" />
            </Button>
          </span>
        ))
      )}
      {open ? (
        <span className="inline-flex items-center gap-1">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="View name"
            className="h-8 w-36"
            aria-label="Saved view name"
          />
          <Button type="button" size="sm" disabled={pending || !name.trim()} onClick={save}>
            Save
          </Button>
          <Button type="button" variant="cancel" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </span>
      ) : (
        <Button type="button" variant="tertiary" size="sm" onClick={() => setOpen(true)}>
          <Bookmark className="size-3.5" aria-hidden />
          Save current filters
        </Button>
      )}
    </div>
  )
}
