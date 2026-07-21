import {
  CalendarCheck,
  FileText,
  Mail,
  MessageSquare,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from 'lucide-react'
import type { ActivityType } from '@/app/generated/prisma/client'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { formatUserDateTime, type DisplayPreferences } from '@/lib/datetime/formats'

type ActivityRow = {
  id: string
  type: ActivityType
  title: string
  description: string | null
  occurredAt: Date
}

const TYPE_META: Record<
  ActivityType,
  { label: string; icon: typeof Sparkles; badge: 'applied' | 'interview' | 'offer' | 'rejected' | 'screening' | 'onHold' | 'medium' }
> = {
  APPLICATION_CREATED: { label: 'Created', icon: Sparkles, badge: 'applied' },
  STATUS_CHANGED: { label: 'Status', icon: Sparkles, badge: 'screening' },
  NOTE_ADDED: { label: 'Note', icon: FileText, badge: 'medium' },
  EMAIL_SENT: { label: 'Email', icon: Mail, badge: 'screening' },
  RECRUITER_CONTACTED: { label: 'Contact', icon: UserRound, badge: 'interview' },
  INTERVIEW_SCHEDULED: { label: 'Interview', icon: CalendarCheck, badge: 'interview' },
  INTERVIEW_COMPLETED: { label: 'Interview done', icon: CalendarCheck, badge: 'offer' },
  ASSESSMENT_RECEIVED: { label: 'Assessment', icon: MessageSquare, badge: 'onHold' },
  ASSESSMENT_SUBMITTED: { label: 'Submitted', icon: MessageSquare, badge: 'screening' },
  OFFER_RECEIVED: { label: 'Offer', icon: ThumbsUp, badge: 'offer' },
  REJECTION_RECEIVED: { label: 'Rejected', icon: ThumbsDown, badge: 'rejected' },
}

export function ActivityTimeline({
  activities,
  prefs,
}: {
  activities: ActivityRow[]
  prefs: DisplayPreferences
}) {
  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
      </CardHeader>
      {activities.length === 0 ? (
        <p className="text-body text-neutral-500">
          Activity will appear as you update this application.
        </p>
      ) : (
        <ul className="space-y-3">
          {activities.map((a) => {
            const meta = TYPE_META[a.type] ?? TYPE_META.STATUS_CHANGED
            const Icon = meta.icon
            return (
              <li key={a.id} className="flex gap-3 text-body">
                <span className="bg-primary-100 text-primary-700 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                  <Icon className="size-3.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-neutral-900">{a.title}</p>
                    <Badge status={meta.badge}>{meta.label}</Badge>
                  </div>
                  {a.description ? (
                    <p className="text-small mt-0.5 text-neutral-600">{a.description}</p>
                  ) : null}
                  <p className="text-small text-neutral-500">
                    {formatUserDateTime(a.occurredAt, prefs)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
