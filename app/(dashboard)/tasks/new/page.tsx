import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { TaskForm } from '@/components/tasks/task-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = { title: 'New task · JobFlow' }

export default async function NewTaskPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/tasks/new')
  const applications = await prisma.application.findMany({ where: { userId: user.id, ...NOT_DELETED }, orderBy: { updatedAt: 'desc' }, include: { company: { select: { name: true } } } })
  return <DashboardPageShell title="New task" description="Add a task to your job-search workflow."><Card className="shadow-level-1"><TaskForm mode="create" applications={applications.map((app) => ({ id: app.id, label: `${app.jobTitle} · ${app.company?.name ?? 'Unknown company'}` }))} defaults={{ title: '', description: '', dueDate: '', reminderAt: '', priority: 'MEDIUM', status: 'PENDING', applicationId: '' }} /></Card></DashboardPageShell>
}
