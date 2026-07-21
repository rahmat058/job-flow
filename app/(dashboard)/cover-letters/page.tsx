import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { DeleteCoverLetterButton } from '@/components/cover-letters/delete-cover-letter-button'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { TableRowActions } from '@/components/ui/table-row-actions'
import { requireSessionUser } from '@/lib/auth'
import { formatUserDate } from '@/lib/datetime/formats'
import { getDisplayPreferences } from '@/lib/datetime/get-display-preferences'
import { parseTableQuery, toPaginatedResult } from '@/lib/pagination'
import { listCoverLetters } from '@/lib/services/cover-letters.service'

export const metadata: Metadata = { title: 'Cover letters · JobFlow' }

export default async function CoverLettersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/cover-letters')

  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : undefined
  const query = parseTableQuery(params, { pageSize: 10, sort: 'updatedAt', sortDir: 'desc' })
  const [listed, prefs] = await Promise.all([
    listCoverLetters(user.id, {
      q,
      skip: query.skip,
      take: query.pageSize,
      sort: query.sort,
      sortDir: query.sortDir,
    }),
    getDisplayPreferences(user.id),
  ])
  const pagination = toPaginatedResult(listed.rows, listed.total, query.page, query.pageSize)

  return (
    <DashboardPageShell
      title="Cover letters"
      description="Templates and versions you can attach to applications."
      actions={
        <ButtonLink href="/cover-letters/new" variant="primary" size="md">
          <Plus className="size-4" aria-hidden />
          New cover letter
        </ButtonLink>
      }>
      <Suspense fallback={<div className="text-body text-neutral-500">Loading table…</div>}>
        <DataTable
          pagination={pagination}
          empty={
            <EmptyState
              title="No cover letters yet"
              description="Write a reusable template, tag it, and version it per role."
            />
          }
          columns={[
            { id: 'name', header: 'Letter', sortable: true, sortKey: 'name' },
            { id: 'tags', header: 'Tags' },
            { id: 'latest', header: 'Latest version' },
            { id: 'versions', header: 'Versions' },
            { id: 'actions', header: 'Actions', headerClassName: 'text-right', className: 'text-right' },
          ]}
          rows={pagination.rows.map((letter) => {
            const latest = letter.versions[0]
            return {
              id: letter.id,
              cells: [
                <div key="name">
                  <p className="font-semibold text-neutral-900">{letter.name}</p>
                  <p className="text-small text-neutral-500">
                    Updated {formatUserDate(letter.updatedAt, prefs)}
                  </p>
                </div>,
                <div key="tags" className="flex flex-wrap gap-1">
                  {letter.tags.length === 0
                    ? '—'
                    : letter.tags.map((tag) => (
                        <Badge key={tag} status="industry">
                          {tag}
                        </Badge>
                      ))}
                </div>,
                latest ? latest.version : '—',
                letter._count.versions,
                <TableRowActions
                  key="actions"
                  viewHref={`/cover-letters/${letter.id}`}
                  editHref={`/cover-letters/${letter.id}/edit`}
                  label={`Actions for ${letter.name}`}
                  menuExtra={
                    <DeleteCoverLetterButton id={letter.id} name={letter.name} variant="menu" />
                  }
                />,
              ],
            }
          })}
        />
      </Suspense>
    </DashboardPageShell>
  )
}
