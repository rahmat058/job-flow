import Link from 'next/link'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'

type InterviewRow = {
  id: string
  title: string
  scheduledLabel: string
  application: { jobTitle: string; company: { name: string } | null }
}

export function UpcomingInterviewsWidget({ interviews }: { interviews: InterviewRow[] }) {
  return (
    <Card className="shadow-level-1">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Upcoming interviews</CardTitle>
          <p className="text-small mt-1 text-neutral-500">Your next scheduled conversations</p>
        </div>
        <CalendarDays className="text-primary-700 size-5" />
      </CardHeader>
      {interviews.length === 0 ? (
        <p className="text-body text-neutral-500">No upcoming interviews scheduled.</p>
      ) : (
        <ul className="space-y-2">
          {interviews.map((interview) => (
            <li key={interview.id} className="rounded-md bg-neutral-50 px-3 py-2">
              <Link
                href={`/interviews/${interview.id}`}
                className="hover:text-primary-700 font-semibold text-neutral-900">
                {interview.title}
              </Link>
              <p className="text-small text-neutral-500">
                {interview.application.jobTitle} · {interview.application.company?.name ?? 'Unknown company'}
              </p>
              <p className="text-small text-primary-700 font-medium">{interview.scheduledLabel}</p>
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/interviews"
        className="text-small text-primary-700 mt-4 inline-flex items-center gap-1 font-semibold hover:underline">
        View all interviews <ArrowRight className="size-4" />
      </Link>
    </Card>
  )
}
