'use client'

import { Eye, MoreVertical, Pencil } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { DropdownLink, DropdownMenu, DropdownSeparator } from '@/components/ui/dropdown-menu'

/**
 * Table row actions: View + Edit icons always visible; overflow (Edit / Delete / …) in a kebab menu.
 */
export function TableRowActions({
  viewHref,
  editHref,
  menuExtra,
  label = 'More actions',
}: {
  viewHref: string
  editHref: string
  /** Menu items after Edit (e.g. Delete, Complete). */
  menuExtra?: React.ReactNode
  label?: string
}) {
  return (
    <div className="inline-flex items-center justify-end gap-0.5">
      <ButtonLink
        href={viewHref}
        variant="tertiary"
        size="icon"
        className="hover:text-primary-700 text-neutral-500"
        aria-label="View">
        <Eye className="size-4" />
      </ButtonLink>
      <ButtonLink
        href={editHref}
        variant="tertiary"
        size="icon"
        className="hover:text-primary-700 text-neutral-500"
        aria-label="Edit">
        <Pencil className="size-4" />
      </ButtonLink>
      <DropdownMenu
        align="right"
        label={label}
        trigger={
          <span className="inline-flex size-8 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900">
            <MoreVertical className="size-4" aria-hidden />
          </span>
        }>
        <DropdownLink href={viewHref}>
          <Eye className="size-4 text-neutral-500" aria-hidden />
          View
        </DropdownLink>
        <DropdownLink href={editHref}>
          <Pencil className="size-4 text-neutral-500" aria-hidden />
          Edit
        </DropdownLink>
        {menuExtra ? (
          <>
            <DropdownSeparator />
            {menuExtra}
          </>
        ) : null}
      </DropdownMenu>
    </div>
  )
}
