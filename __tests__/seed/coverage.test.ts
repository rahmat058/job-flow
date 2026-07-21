import { SEED_TABLE_CHECKS } from '@/prisma/seed/verify'
import { DEMO_EMAIL, DEMO_PASSWORD, SEED_IDS, DEFAULT_SKILLS } from '@/prisma/seed/constants'

describe('seed constants & coverage checklist', () => {
  it('exposes demo credentials for manual / e2e login', () => {
    expect(DEMO_EMAIL).toBe('demo@jobflow.dev')
    expect(DEMO_PASSWORD.length).toBeGreaterThanOrEqual(10)
  })

  it('keeps stable seed IDs for fixture references', () => {
    expect(SEED_IDS.application).toBe('seed-app-fullstack')
    expect(SEED_IDS.company).toBe('seed-company-acme')
    expect(SEED_IDS.interview).toBe('seed-interview-tech')
  })

  it('includes core skill catalog', () => {
    expect(DEFAULT_SKILLS.map((s) => s.slug)).toEqual(
      expect.arrayContaining(['typescript', 'react', 'nextjs', 'postgresql']),
    )
  })

  it('lists every Prisma model in seed verification', () => {
    const labels = SEED_TABLE_CHECKS.map((c) => c.label)
    expect(labels).toEqual(
      expect.arrayContaining([
        'User',
        'UserProfile',
        'Application',
        'Company',
        'Contact',
        'Interview',
        'Task',
        'Resume',
        'CoverLetter',
        'Skill',
        'Note',
        'Notification',
        'SavedView',
        'JobSearchGoal',
        'AIAnalysis',
      ]),
    )
    expect(labels.length).toBeGreaterThanOrEqual(28)
  })
})
