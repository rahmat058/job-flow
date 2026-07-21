import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { TaskForm } from '@/components/tasks/task-form'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Card } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { getTask } from '@/lib/services/tasks.service'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = { title: 'Edit task · JobFlow' }
const dateInput = (date: Date | null) => (date ? date.toISOString().slice(0, 10) : '')
const dateTimeInput = (date: Date | null) => (date ? new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : '')

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/tasks')
  const { id } = await params
  const [task, applications] = await Promise.all([getTask(user.id, id), prisma.application.findMany({ where: { userId: user.id, ...NOT_DELETED }, orderBy: { updatedAt: 'desc' }, include: { company: { select: { name: true } } } })])
  if (!task) notFound()
  return <DashboardPageShell title="Edit task" description={task.title}><Card className="shadow-level-1"><TaskForm mode="edit" taskId={task.id} applications={applications.map((app) => ({ id: app.id, label: `${app.jobTitle} · ${app.company?.name ?? 'Unknown company'}` }))} defaults={{ title: task.title, description: task.description ?? '', dueDate: dateInput(task.dueDate), reminderAt: dateTimeInput(task.reminderAt), priority: task.priority, status: task.status, applicationId: task.applicationId ?? '' }} /></Card></DashboardPageShell>
}
