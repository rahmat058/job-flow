import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CsvImportWizard } from '@/components/import/csv-import-wizard'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ButtonLink } from '@/components/ui/button'
import { requireSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Import · JobFlow' }

export default async function ImportPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/import')

  return (
    <DashboardPageShell
      title="Import applications"
      description="Upload → map columns → validate → preview → import."
      actions={
        <ButtonLink href="/export" variant="secondary" size="md">
          Go to export
        </ButtonLink>
      }>
      <CsvImportWizard />
    </DashboardPageShell>
  )
}
