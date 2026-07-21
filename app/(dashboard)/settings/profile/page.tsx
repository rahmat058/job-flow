import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { ProfileSettingsPanel } from '@/components/settings/profile-settings-panel'
import { DeleteAccountPanel } from '@/components/settings/delete-account-panel'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { requireSessionUser } from '@/lib/auth'
import { getSettings } from '@/lib/services/settings.service'

export const metadata: Metadata = {
  title: 'Profile · JobFlow',
}

export default async function ProfileSettingsPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/settings/profile')

  const profile = await getSettings(user.id)
  if (!profile) redirect('/login')

  return (
    <DashboardPageShell title="Profile" description="Your personal details and career preferences.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-level-1" id="profile">
          <CardHeader>
            <CardTitle>Profile settings</CardTitle>
          </CardHeader>
          <ProfileSettingsPanel
            defaults={{
              name: profile.name ?? '',
              email: profile.email,
              image: profile.image ?? '',
              professionalTitle: profile.profile?.professionalTitle ?? '',
              currentLocation: profile.profile?.currentLocation ?? '',
              preferredLocations: (profile.profile?.preferredLocations ?? []).join(', '),
              remotePreference: profile.profile?.remotePreference ?? '',
              primaryTechnologies: (profile.profile?.primaryTechnologies ?? []).join(', '),
              targetRoles: (profile.profile?.targetRoles ?? []).join(', '),
              preferredEmploymentType: profile.profile?.preferredEmploymentType ?? '',
              bio: profile.profile?.bio ?? '',
              linkedInUrl: profile.profile?.linkedInUrl ?? '',
              portfolioUrl: profile.profile?.portfolioUrl ?? '',
              githubUrl: profile.profile?.githubUrl ?? '',
              yearsOfExperience: profile.profile?.yearsOfExperience?.toString() ?? '',
              expectedSalaryMin: profile.profile?.expectedSalaryMin?.toString() ?? '',
              expectedSalaryMax: profile.profile?.expectedSalaryMax?.toString() ?? '',
              expectedSalaryCurrency: profile.profile?.expectedSalaryCurrency ?? '',
            }}
          />
        </Card>

        <div className="space-y-4">
          <Card className="shadow-level-1">
            <CardHeader>
              <CardTitle>Also in settings</CardTitle>
            </CardHeader>
            <ul className="text-body space-y-3 text-neutral-700">
              <li>
                <Link href="/settings" className="text-primary-700 font-semibold hover:underline">
                  Application settings
                </Link>
                <p className="text-small text-neutral-500">
                  Timezone, date format, and time format for the whole site.
                </p>
              </li>
              <li>
                <Link href="/skills" className="text-primary-700 font-semibold hover:underline">
                  Skills profile
                </Link>
                <p className="text-small text-neutral-500">Skills used for job requirement match on applications.</p>
              </li>
            </ul>
          </Card>

          <DeleteAccountPanel />
        </div>
      </div>
    </DashboardPageShell>
  )
}
