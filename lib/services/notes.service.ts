import 'server-only'

import { revalidatePath } from 'next/cache'
import { firstZodIssue } from '@/lib/action-result'
import prisma from '@/lib/prisma'
import { logApplicationActivity } from '@/lib/services/activity.service'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import { noteFormSchema } from '@/schemas/note.schema'
import type { NoteEntityType } from '@/app/generated/prisma/client'

function revalidateNoteEntity(
  entityType: NoteEntityType,
  ids: {
    applicationId?: string | null
    companyId?: string | null
    contactId?: string | null
    interviewId?: string | null
  },
) {
  if (entityType === 'APPLICATION' && ids.applicationId) {
    revalidatePath(`/applications/${ids.applicationId}`)
  }
  if (entityType === 'COMPANY' && ids.companyId) {
    revalidatePath(`/companies/${ids.companyId}`)
  }
  if (entityType === 'CONTACT' && ids.contactId) {
    revalidatePath(`/contacts/${ids.contactId}`)
  }
  if (entityType === 'INTERVIEW' && ids.interviewId) {
    revalidatePath(`/interviews/${ids.interviewId}`)
  }
}

export async function listNotesForEntity(userId: string, entityType: NoteEntityType, entityId: string) {
  const where =
    entityType === 'APPLICATION'
      ? { applicationId: entityId }
      : entityType === 'COMPANY'
        ? { companyId: entityId }
        : entityType === 'CONTACT'
          ? { contactId: entityId }
          : { interviewId: entityId }

  return prisma.note.findMany({
    where: { userId, entityType, ...where, ...NOT_DELETED },
    orderBy: { updatedAt: 'desc' },
  })
}

export async function createNote(userId: string, raw: unknown): Promise<ServiceResult<{ id: string }>> {
  const parsed = noteFormSchema.safeParse(raw)
  if (!parsed.success) return fail(firstZodIssue(parsed.error), 422)
  const data = parsed.data

  if (data.entityType === 'APPLICATION') {
    if (!data.applicationId) return fail('Application is required.', 422)
    const owned = await prisma.application.findFirst({
      where: { id: data.applicationId, userId, ...NOT_DELETED },
    })
    if (!owned) return fail('Application not found.', 404)
  }
  if (data.entityType === 'COMPANY') {
    if (!data.companyId) return fail('Company is required.', 422)
    const owned = await prisma.company.findFirst({
      where: { id: data.companyId, userId, ...NOT_DELETED },
    })
    if (!owned) return fail('Company not found.', 404)
  }
  if (data.entityType === 'CONTACT') {
    if (!data.contactId) return fail('Contact is required.', 422)
    const owned = await prisma.contact.findFirst({
      where: { id: data.contactId, userId, ...NOT_DELETED },
    })
    if (!owned) return fail('Contact not found.', 404)
  }
  if (data.entityType === 'INTERVIEW') {
    if (!data.interviewId) return fail('Interview is required.', 422)
    const owned = await prisma.interview.findFirst({
      where: { id: data.interviewId, userId, ...NOT_DELETED },
    })
    if (!owned) return fail('Interview not found.', 404)
  }

  const note = await prisma.note.create({
    data: {
      userId,
      entityType: data.entityType,
      applicationId: data.applicationId ?? null,
      companyId: data.companyId ?? null,
      contactId: data.contactId ?? null,
      interviewId: data.interviewId ?? null,
      title: data.title ?? null,
      content: data.content,
    },
  })

  if (data.entityType === 'APPLICATION' && data.applicationId) {
    await logApplicationActivity({
      userId,
      applicationId: data.applicationId,
      type: 'NOTE_ADDED',
      title: data.title?.trim() || 'Note added',
      description: data.content.slice(0, 160),
    })
  }

  revalidateNoteEntity(data.entityType, data)
  return ok({ id: note.id }, 'Note saved.')
}

export async function deleteNote(userId: string, id: string): Promise<ServiceResult<{ id: string }>> {
  const existing = await prisma.note.findFirst({ where: { id, userId, ...NOT_DELETED } })
  if (!existing) return fail('Note not found.', 404)

  await prisma.note.update({ where: { id }, data: { deletedAt: new Date() } })
  revalidateNoteEntity(existing.entityType, existing)
  return ok({ id }, 'Note deleted.')
}
