import 'server-only'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'
import { fail, ok, type ServiceResult } from '@/lib/services/result'
import type { MappedImportRow } from '@/lib/import/client'

export type { MappedImportRow }

export async function commitImport(
  userId: string,
  rows: MappedImportRow[],
): Promise<ServiceResult<{ imported: number; skipped: number }>> {
  if (rows.length === 0) return fail('No valid rows to import.', 422)
  if (rows.length > 200) return fail('Import limited to 200 rows per batch.', 422)

  const [stages, sources] = await Promise.all([
    prisma.applicationStage.findMany({ where: { userId }, orderBy: { sortOrder: 'asc' } }),
    prisma.jobSource.findMany({ where: { userId } }),
  ])

  const defaultStage =
    stages.find((s) => s.slug === 'applied') ?? stages.find((s) => s.slug === 'wishlist') ?? stages[0]
  if (!defaultStage) return fail('No pipeline stages found.', 400)

  let imported = 0
  let skipped = 0

  for (const row of rows) {
    try {
      let company = await prisma.company.findFirst({
        where: { userId, ...NOT_DELETED, name: { equals: row.company, mode: 'insensitive' } },
      })
      if (!company) {
        company = await prisma.company.create({
          data: { userId, name: row.company },
        })
      }

      const stage =
        (row.stage
          ? stages.find(
              (s) =>
                s.name.toLowerCase() === row.stage!.toLowerCase() ||
                s.slug.toLowerCase() === row.stage!.toLowerCase(),
            )
          : null) ?? defaultStage

      const source = row.source
        ? sources.find((s) => s.name.toLowerCase() === row.source!.toLowerCase())
        : null

      const appliedAt = row.appliedAt ? new Date(row.appliedAt) : new Date()

      await prisma.application.create({
        data: {
          userId,
          jobTitle: row.jobTitle,
          companyId: company.id,
          stageId: stage.id,
          jobSourceId: source?.id ?? null,
          location: row.location ?? null,
          remoteType: row.remoteType ?? null,
          employmentType: row.employmentType ?? null,
          jobUrl: row.jobUrl || null,
          appliedAt: Number.isNaN(appliedAt.getTime()) ? new Date() : appliedAt,
          priority: row.priority ?? 'MEDIUM',
          personalNotes: row.personalNotes ?? null,
        },
      })
      imported++
    } catch {
      skipped++
    }
  }

  revalidatePath('/applications')
  revalidatePath('/companies')
  revalidatePath('/dashboard')
  revalidatePath('/pipeline')
  return ok({ imported, skipped }, `Imported ${imported} application(s).`)
}
