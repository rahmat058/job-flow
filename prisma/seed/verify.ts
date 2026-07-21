import type { PrismaClient } from '../../app/generated/prisma/client'

/** Every Prisma model that must have ≥1 row after a full seed. */
export const SEED_TABLE_CHECKS = [
  { label: 'User', count: (p: PrismaClient) => p.user.count() },
  { label: 'UserProfile', count: (p: PrismaClient) => p.userProfile.count() },
  { label: 'Account', count: (p: PrismaClient) => p.account.count() },
  { label: 'Session', count: (p: PrismaClient) => p.session.count() },
  { label: 'VerificationToken', count: (p: PrismaClient) => p.verificationToken.count() },
  { label: 'ApplicationStage', count: (p: PrismaClient) => p.applicationStage.count() },
  { label: 'JobSource', count: (p: PrismaClient) => p.jobSource.count() },
  { label: 'Company', count: (p: PrismaClient) => p.company.count() },
  { label: 'Contact', count: (p: PrismaClient) => p.contact.count() },
  { label: 'Application', count: (p: PrismaClient) => p.application.count() },
  { label: 'ApplicationContact', count: (p: PrismaClient) => p.applicationContact.count() },
  { label: 'ApplicationStatusHistory', count: (p: PrismaClient) => p.applicationStatusHistory.count() },
  { label: 'ApplicationActivity', count: (p: PrismaClient) => p.applicationActivity.count() },
  { label: 'Interview', count: (p: PrismaClient) => p.interview.count() },
  { label: 'InterviewParticipant', count: (p: PrismaClient) => p.interviewParticipant.count() },
  { label: 'Task', count: (p: PrismaClient) => p.task.count() },
  { label: 'Reminder', count: (p: PrismaClient) => p.reminder.count() },
  { label: 'Resume', count: (p: PrismaClient) => p.resume.count() },
  { label: 'ResumeVersion', count: (p: PrismaClient) => p.resumeVersion.count() },
  { label: 'CoverLetter', count: (p: PrismaClient) => p.coverLetter.count() },
  { label: 'CoverLetterVersion', count: (p: PrismaClient) => p.coverLetterVersion.count() },
  { label: 'Skill', count: (p: PrismaClient) => p.skill.count() },
  { label: 'UserSkill', count: (p: PrismaClient) => p.userSkill.count() },
  { label: 'ApplicationSkill', count: (p: PrismaClient) => p.applicationSkill.count() },
  { label: 'Note', count: (p: PrismaClient) => p.note.count() },
  { label: 'Notification', count: (p: PrismaClient) => p.notification.count() },
  { label: 'SavedView', count: (p: PrismaClient) => p.savedView.count() },
  { label: 'JobSearchGoal', count: (p: PrismaClient) => p.jobSearchGoal.count() },
  { label: 'AIAnalysis', count: (p: PrismaClient) => p.aIAnalysis.count() },
] as const

export type SeedVerifyResult = {
  ok: boolean
  counts: Record<string, number>
  missing: string[]
}

export async function verifySeedCoverage(prisma: PrismaClient): Promise<SeedVerifyResult> {
  const counts: Record<string, number> = {}
  const missing: string[] = []

  for (const check of SEED_TABLE_CHECKS) {
    const n = await check.count(prisma)
    counts[check.label] = n
    if (n < 1) missing.push(check.label)
  }

  return { ok: missing.length === 0, counts, missing }
}
