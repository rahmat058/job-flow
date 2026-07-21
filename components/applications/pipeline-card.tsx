'use client'

import Link from 'next/link'
import { Building2, GripVertical, MapPin } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Badge } from '@/components/ui/badge'
import { mapPriorityToBadge, priorityLabel } from '@/lib/applications/stage-badge'
import { cn } from '@/lib/utils/cn'
import type { PipelineCard } from '@/types/pipeline'

const PRIORITY_ACCENT: Record<string, string> = {
  LOW: 'bg-neutral-300',
  MEDIUM: 'bg-primary-400',
  HIGH: 'bg-coral-500',
  URGENT: 'bg-error',
}

export function PipelineCardView({
  card,
  dragging,
  dragHandleProps,
}: {
  card: PipelineCard
  dragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>
}) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-md border border-neutral-200 bg-surface shadow-level-1',
        'transition-[box-shadow,border-color,transform] duration-150',
        'hover:border-neutral-300 hover:shadow-level-2',
        dragging && 'scale-[1.02] shadow-level-3 ring-2 ring-primary-700/20',
      )}>
      <span
        className={cn(
          'absolute inset-y-0 left-0 w-1',
          PRIORITY_ACCENT[card.priority] ?? 'bg-primary-400',
        )}
        aria-hidden
      />
      <div className="flex gap-2 py-3 pr-3 pl-3.5">
        <button
          type="button"
          className={cn(
            'mt-0.5 inline-flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md',
            'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 active:cursor-grabbing',
            'focus-visible:ring-ring/30 focus-visible:ring-2 focus-visible:outline-none',
          )}
          aria-label="Drag application"
          {...dragHandleProps}>
          <GripVertical className="size-4" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <Link
            href={`/applications/${card.id}`}
            className="line-clamp-2 text-body font-semibold text-neutral-900 hover:text-primary-700"
            onClick={(event) => event.stopPropagation()}>
            {card.jobTitle}
          </Link>
          <p className="mt-1 flex items-center gap-1.5 truncate text-small text-neutral-500">
            <Building2 className="size-3.5 shrink-0 text-neutral-400" aria-hidden />
            <span className="truncate">{card.companyName}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-2.5">
            <Badge status={mapPriorityToBadge(card.priority)}>
              {priorityLabel(card.priority)}
            </Badge>
            {card.location && card.location !== '—' ? (
              <span className="inline-flex items-center gap-1 text-xsmall text-neutral-500">
                <MapPin className="size-3 shrink-0" aria-hidden />
                {card.location}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

export function SortablePipelineCard({ card }: { card: PipelineCard }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(isDragging && 'opacity-35')}>
      <PipelineCardView
        card={card}
        dragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}
