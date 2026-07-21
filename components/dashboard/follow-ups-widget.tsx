import Link from 'next/link'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import type { FollowUpRecommendation } from '@/lib/services/follow-ups.service'
import { cn } from '@/lib/utils/cn'

const PRIORITY_STYLES = {
  high: 'bg-coral-100 text-coral-600',
  medium: 'bg-[#FEF3C7] text-[#B45309]',
  low: 'bg-neutral-100 text-neutral-600',
} as const

export function FollowUpsWidget({ items }: { items: FollowUpRecommendation[] }) {
  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>Follow-ups needed</CardTitle>
      </CardHeader>
      {items.length === 0 ? (
        <p className="text-body text-neutral-500">You’re clear — no recommended follow-ups right now.</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 6).map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="block rounded-md border border-neutral-200 px-3 py-2 transition-colors hover:border-primary-200 hover:bg-primary-100/20">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-xsmall font-semibold capitalize',
                      PRIORITY_STYLES[item.priority],
                    )}>
                    {item.priority}
                  </span>
                  <span className="text-small font-semibold text-neutral-900">{item.title}</span>
                </div>
                <p className="text-xsmall mt-1 text-neutral-500">{item.reason}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
