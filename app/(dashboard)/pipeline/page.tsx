import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import {
  PipelineBoard,
  type PipelineColumn,
} from '@/components/applications/pipeline-board'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { requireSessionUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NOT_DELETED } from '@/lib/services/soft-delete'

export const metadata: Metadata = {
  title: 'Pipeline · JobFlow',
}

export default async function PipelinePage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/pipeline')

  const [stages, applications, visibilityUser] = await Promise.all([
    prisma.applicationStage.findMany({
      where: { userId: user.id },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.application.findMany({
      where: { userId: user.id, ...NOT_DELETED },
      include: {
        company: { select: { name: true } },
        stage: { select: { slug: true } },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.user.findFirst({
      where: { id: user.id, ...NOT_DELETED },
      select: { pipelineVisibleStageIds: true },
    }),
  ])

  const columns: PipelineColumn[] = stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    slug: stage.slug,
    color: stage.color,
    isTerminal: stage.isTerminal,
    cards: applications
      .filter((app) => app.stageId === stage.id)
      .map((app) => ({
        id: app.id,
        jobTitle: app.jobTitle,
        companyName: app.company?.name ?? 'No company',
        stageId: app.stageId,
        stageSlug: app.stage.slug,
        location: app.location ?? '—',
        priority: app.priority,
      })),
  }))

  return (
    <DashboardPageShell
      title="Pipeline"
      description="Drag applications across stages. Manage columns, hide closed outcomes, and every move is saved to history."
      actions={
        <ButtonLink href="/applications/new" variant="primary" size="md">
          New application
        </ButtonLink>
      }>
      <PipelineBoard
        columns={columns}
        initialVisibleStageIds={visibilityUser?.pipelineVisibleStageIds ?? []}
      />
    </DashboardPageShell>
  )
}
