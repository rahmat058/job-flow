import { Pencil } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'

/**
 * Shared Edit control for detail pages — filled slate + white label/icon.
 * Pair with Delete*Button variant="button" in the same flex row.
 */
export function EditButtonLink({ href, label = 'Edit' }: { href: string; label?: string }) {
  return (
    <ButtonLink href={href} variant="edit" size="md">
      <Pencil className="size-4" aria-hidden />
      {label}
    </ButtonLink>
  )
}

/** Detail-page action row (Edit + Delete slot). */
export function DetailPageActions({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}
