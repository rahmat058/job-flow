import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import { accelerateArgs, USER_DATA_CACHE } from '@/lib/api/accelerate-cache'
import prisma from '@/lib/prisma'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { taskFormSchema } from '@/schemas/task.schema'

function revalidateTaskPaths(id?: string) {
  revalidatePath('/dashboard')
  revalidatePath('/tasks')
  if (id) revalidatePath(`/tasks/${id}`)
}

function taskData(data: ReturnType<typeof taskFormSchema.parse>) {
  return {
    title: data.title,
    description: data.description ?? null,
    dueDate: data.dueDate ? new Date(`${data.dueDate}T00:00:00`) : null,
    reminderAt: data.reminderAt ? new Date(data.reminderAt) : null,
    priority: data.priority,
    status: data.status,
    applicationId: data.applicationId ?? null,
    completedAt: data.status === 'COMPLETED' ? new Date() : null,
  }
}

async function ownedApplication(userId: string, applicationId?: string) {
  if (!applicationId) return true
  return Boolean(
    await prisma.application.findFirst({ where: { id: applicationId, userId, ...NOT_DELETED }, select: { id: true } }),
  )
}

export async function listTasks(
  userId: string,
  filters: {
    q?: string
    status?: string
    skip?: number
    take?: number
    sort?: string
    sortDir?: 'asc' | 'desc'
  } = {},
) {
  const where = {
    userId,
    ...NOT_DELETED,
    ...(filters.status ? { status: filters.status as never } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: 'insensitive' as const } },
            { description: { contains: filters.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const sortDir = filters.sortDir ?? 'asc'
  const orderBy =
    filters.sort === 'title'
      ? [{ title: sortDir }]
      : filters.sort === 'status'
        ? [{ status: sortDir }]
        : [{ dueDate: { sort: sortDir, nulls: 'last' as const } }, { updatedAt: 'desc' as const }]

  const [total, rows] = await Promise.all([
    prisma.task.count(accelerateArgs({ where }, USER_DATA_CACHE)),
    prisma.task.findMany(
      accelerateArgs(
        {
          where,
          orderBy,
          skip: filters.skip ?? 0,
          take: filters.take,
          include: {
            application: {
              select: { id: true, jobTitle: true, company: { select: { name: true } } },
            },
          },
        },
        USER_DATA_CACHE,
      ),
    ),
  ])

  return { rows, total }
}

export async function getTask(userId: string, id: string) {
  return prisma.task.findFirst(
    accelerateArgs(
      {
        where: { id, userId, ...NOT_DELETED },
        include: {
          application: {
            select: { id: true, jobTitle: true, company: { select: { name: true } } },
          },
        },
      },
      USER_DATA_CACHE,
    ),
  )
}

export async function createTask(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = taskFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)
  if (!(await ownedApplication(userId, parsed.data.applicationId))) return fail('Application not found.', 404)
  const task = await prisma.task.create({ data: { userId, ...taskData(parsed.data) } })
  revalidateTaskPaths(task.id)
  return ok({ id: task.id }, 'Task created.')
}

export async function updateTask(userId: string, id: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = taskFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)
  const existing = await prisma.task.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Task not found.', 404)
  if (!(await ownedApplication(userId, parsed.data.applicationId))) return fail('Application not found.', 404)
  await prisma.task.update({ where: { id }, data: taskData(parsed.data) })
  revalidateTaskPaths(id)
  return ok({ id }, 'Task updated.')
}

export async function deleteTask(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.task.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Task not found.', 404)
  await prisma.task.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateTaskPaths(id)
  return ok({ id }, 'Task deleted.')
}

export async function completeTask(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.task.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Task not found.', 404)
  await prisma.task.update({ where: { id }, data: { status: 'COMPLETED', completedAt: new Date() } })
  revalidateTaskPaths(id)
  return ok({ id }, 'Task completed.')
}

export async function reopenTask(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.task.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Task not found.', 404)
  await prisma.task.update({ where: { id }, data: { status: 'PENDING', completedAt: null } })
  revalidateTaskPaths(id)
  return ok({ id }, 'Task reopened.')
}

export async function listTodayAndOverdue(userId: string) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const tomorrow = new Date(start)
  tomorrow.setDate(tomorrow.getDate() + 1)
  return prisma.task.findMany({
    where: {
      userId,
      ...NOT_DELETED,
      status: { notIn: ['COMPLETED', 'CANCELLED'] },
      dueDate: { not: null, lt: tomorrow },
    },
    orderBy: { dueDate: 'asc' },
    include: { application: { select: { id: true, jobTitle: true, company: { select: { name: true } } } } },
  })
}
