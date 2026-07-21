import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { InterviewForm } from '@/components/interviews/interview-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { getInterview } from '@/lib/services/interviews.service'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = { title: 'Edit interview · JobFlow' }
const dateTimeInput = (date: Date | null) => (date ? new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : '')
export default async function EditInterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/interviews')
  const { id } = await params
  const [interview, applications] = await Promise.all([getInterview(user.id, id), prisma.application.findMany({ where: { userId: user.id, ...NOT_DELETED }, orderBy: { updatedAt: 'desc' }, include: { company: { select: { name: true } } } })])
  if (!interview) notFound()
  return <DashboardPageShell title="Edit interview" description={interview.title}><Card className="shadow-level-1"><InterviewForm mode="edit" interviewId={interview.id} applications={applications.map((app) => ({ id: app.id, label: `${app.jobTitle} · ${app.company?.name ?? 'Unknown company'}` }))} defaults={{ title: interview.title, type: interview.type, scheduledAt: dateTimeInput(interview.scheduledAt), endsAt: dateTimeInput(interview.endsAt), timezone: interview.timezone ?? '', meetingUrl: interview.meetingUrl ?? '', location: interview.location ?? '', preparationNotes: interview.preparationNotes ?? '', interviewNotes: interview.interviewNotes ?? '', result: interview.result, applicationId: interview.applicationId, checklistResearchCompany: interview.checklistResearchCompany, checklistReviewJd: interview.checklistReviewJd, checklistPrepareIntroduction: interview.checklistPrepareIntroduction, checklistReviewCv: interview.checklistReviewCv, checklistPracticeBehavioral: interview.checklistPracticeBehavioral, checklistPrepareQuestions: interview.checklistPrepareQuestions }} /></Card></DashboardPageShell>
}
