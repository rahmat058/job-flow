import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { InterviewForm } from '@/components/interviews/interview-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = { title: 'New interview · JobFlow' }
export default async function NewInterviewPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/interviews/new')
  const applications = await prisma.application.findMany({ where: { userId: user.id, ...NOT_DELETED }, orderBy: { updatedAt: 'desc' }, include: { company: { select: { name: true } } } })
  return <DashboardPageShell title="Schedule interview" description="Plan the next step in an application."><Card className="shadow-level-1"><InterviewForm mode="create" applications={applications.map((app) => ({ id: app.id, label: `${app.jobTitle} · ${app.company?.name ?? 'Unknown company'}` }))} defaults={{ title: '', type: 'TECHNICAL', scheduledAt: '', endsAt: '', timezone: 'UTC', meetingUrl: '', location: '', preparationNotes: '', interviewNotes: '', result: 'PENDING', applicationId: '', checklistResearchCompany: false, checklistReviewJd: false, checklistPrepareIntroduction: false, checklistReviewCv: false, checklistPracticeBehavioral: false, checklistPrepareQuestions: false }} /></Card></DashboardPageShell>
}
