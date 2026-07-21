import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { SkillsProfilePanel } from '@/components/skills/skills-profile-panel'
import { DashboardPageShell } from '@/components/dashboard/page-shell'
import { requireSessionUser } from '@/lib/auth'
import { listSkillCatalog, listUserSkills } from '@/lib/services/skills.service'

export const metadata: Metadata = { title: 'Skills · JobFlow' }

export default async function SkillsPage() {
  const user = await requireSessionUser()
  if (!user) redirect('/login?callbackUrl=/skills')

  const [skills, catalog] = await Promise.all([listUserSkills(user.id), listSkillCatalog()])

  return (
    <DashboardPageShell
      title="Skills"
      description="Maintain your skills profile and compare it against job requirements.">
      <SkillsProfilePanel
        skills={skills.map((row) => ({
          id: row.id,
          proficiency: row.proficiency,
          yearsUsed: row.yearsUsed,
          skill: {
            id: row.skill.id,
            name: row.skill.name,
            category: row.skill.category,
          },
        }))}
        catalogNames={catalog.map((s) => s.name)}
      />
    </DashboardPageShell>
  )
}
