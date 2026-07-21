import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ApplicationSettingsPanel } from '@/components/settings/application-settings-panel'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { normalizeDisplayPreferences } from '@/lib/datetime/formats'
import { requireSessionUser } from '@/lib/auth'
import { getSettings } from '@/lib/services/settings.service'

export const metadata: Metadata = {
  title: 'Application settings · JobFlow',
}

export default async function ApplicationSettingsPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/settings')

  const profile = await getSettings(user.id)
  if (!profile) redirect('/login')

  const prefs = normalizeDisplayPreferences(profile)

  return (
    <DashboardPageShell
      title="Application settings"
      description="Timezone and date/time formats used across your JobFlow workspace.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Application settings</CardTitle>
          </CardHeader>
          <ApplicationSettingsPanel
            defaults={{
              timezone: prefs.timezone,
              dateFormat: prefs.dateFormat,
              timeFormat: prefs.timeFormat,
            }}
          />
        </Card>

        <Card className="shadow-level-1">
          <CardHeader>
            <CardTitle>Also in settings</CardTitle>
          </CardHeader>
          <ul className="text-body space-y-3 text-neutral-700">
            <li>
              <Link href="/settings/profile" className="text-primary-700 font-semibold hover:underline">
                Profile settings
              </Link>
              <p className="text-small text-neutral-500">Name, professional details, salary, and links.</p>
            </li>
            <li className="text-small text-neutral-500">
              Default pipeline stages are provisioned on register. Job sources and email preferences can be extended
              later.
            </li>
          </ul>
        </Card>
      </div>
    </DashboardPageShell>
  )
}
