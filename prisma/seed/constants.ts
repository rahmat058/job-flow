/** Shared seed / demo credentials — safe to import from tests. */

export const DEMO_EMAIL = 'demo@jobflow.dev'
export const DEMO_PASSWORD = 'JobFlowDemo1!'

export const SEED_IDS = {
  company: 'seed-company-acme',
  contact: 'seed-contact-sarah',
  application: 'seed-app-fullstack',
  interview: 'seed-interview-tech',
  interviewParticipant: 'seed-interview-participant',
  task: 'seed-task-followup',
  taskOverdue: 'seed-task-overdue',
  reminder: 'seed-reminder-followup',
  resume: 'seed-resume-primary',
  resumeVersion: 'seed-resume-v1',
  resumeVersion2: 'seed-resume-v2',
  coverLetter: 'seed-cover-general',
  coverLetterVersion: 'seed-cover-v1',
  noteApp: 'seed-note-application',
  noteCompany: 'seed-note-company',
  noteContact: 'seed-note-contact',
  noteInterview: 'seed-note-interview',
  notificationInterview: 'seed-notification-interview',
  notificationDeadline: 'seed-notification-deadline',
  notificationFollowUp: 'seed-notification-followup',
  notificationReminder: 'seed-notification-reminder',
  notificationSystem: 'seed-notification-system',
  savedView: 'seed-saved-view-active',
  goalApps: 'seed-goal-weekly-apps',
  goalContacts: 'seed-goal-weekly-contacts',
  aiAnalysis: 'seed-ai-skill-gap',
  account: 'seed-account-credentials',
  session: 'seed-session-demo',
  statusHistory: 'seed-status-history',
  activityCreated: 'seed-activity-created',
  activityStatus: 'seed-activity-status',
  activityInterview: 'seed-activity-interview',
  activityNote: 'seed-activity-note',
  activityContact: 'seed-activity-contact',
} as const

export const DEFAULT_SKILLS = [
  { name: 'TypeScript', slug: 'typescript', category: 'Language' },
  { name: 'React', slug: 'react', category: 'Frontend' },
  { name: 'Next.js', slug: 'nextjs', category: 'Frontend' },
  { name: 'Node.js', slug: 'nodejs', category: 'Backend' },
  { name: 'PostgreSQL', slug: 'postgresql', category: 'Database' },
  { name: 'Prisma', slug: 'prisma', category: 'ORM' },
] as const

export function startOfWeek(date: Date) {
  const d = new Date(date)
  const day = d.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setUTCDate(d.getUTCDate() + diff)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

export function endOfWeek(date: Date) {
  const d = startOfWeek(date)
  d.setUTCDate(d.getUTCDate() + 6)
  d.setUTCHours(23, 59, 59, 999)
  return d
}
