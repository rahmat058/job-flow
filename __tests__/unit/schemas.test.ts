import {
  applicationFormSchema,
  applicationFilterSchema,
} from '@/schemas/application.schema'
import { goalFormSchema } from '@/schemas/goal.schema'
import { profileSettingsFormSchema } from '@/schemas/settings.schema'
import { userSkillFormSchema } from '@/schemas/skill.schema'

describe('applicationFormSchema', () => {
  const validBase = {
    jobTitle: 'Senior Engineer',
    companyId: 'company-1',
    stageId: 'stage-1',
    jobSourceId: 'source-1',
    jobUrl: 'https://example.com/jobs/1',
    location: 'Berlin',
    remoteType: 'REMOTE',
    employmentType: 'FULL_TIME',
    salaryMin: '80000',
    salaryMax: '110000',
    salaryCurrency: 'USD',
    appliedAt: '2026-07-01',
    closingDate: '2026-08-01',
    priority: 'HIGH',
    resumeVersionId: '',
    coverLetterVersionId: '',
    jobDescription: 'Build things',
    requirements: 'TypeScript',
    responsibilities: 'Ship features',
    benefits: 'Remote',
    personalNotes: 'Great fit',
  }

  it('accepts full application payload with JD snapshot fields', () => {
    expect(applicationFormSchema.safeParse(validBase).success).toBe(true)
  })

  it('rejects missing remote type', () => {
    const result = applicationFormSchema.safeParse({ ...validBase, remoteType: '' })
    expect(result.success).toBe(false)
  })

  it('rejects salary max below min', () => {
    const result = applicationFormSchema.safeParse({
      ...validBase,
      salaryMin: '120000',
      salaryMax: '90000',
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid closing date format', () => {
    const result = applicationFormSchema.safeParse({ ...validBase, closingDate: '07/01/2026' })
    expect(result.success).toBe(false)
  })
})

describe('profileSettingsFormSchema', () => {
  it('accepts career preference fields added in Phase 2', () => {
    const result = profileSettingsFormSchema.safeParse({
      name: 'Demo Seeker',
      email: 'demo@jobflow.dev',
      image: 'https://example.com/avatar.jpg',
      professionalTitle: 'Engineer',
      currentLocation: 'Berlin',
      preferredLocations: 'Berlin, Remote EU',
      remotePreference: 'FLEXIBLE',
      primaryTechnologies: 'TypeScript, React',
      targetRoles: 'Full-stack engineer',
      preferredEmploymentType: 'FULL_TIME',
      bio: 'Builder',
      linkedInUrl: 'https://linkedin.com/in/demo',
      portfolioUrl: '',
      githubUrl: '',
      yearsOfExperience: '5',
      expectedSalaryMin: '80000',
      expectedSalaryMax: '120000',
      expectedSalaryCurrency: 'eur',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.expectedSalaryCurrency).toBe('EUR')
    }
  })
})

describe('applicationFilterSchema', () => {
  it('accepts advanced filter fields', () => {
    expect(
      applicationFilterSchema.safeParse({
        q: 'frontend',
        stageId: 'stage-1',
        priority: 'HIGH',
        companyId: 'co-1',
        jobSourceId: 'src-1',
        remoteType: 'HYBRID',
        employmentType: 'CONTRACT',
        location: 'Berlin',
        appliedFrom: '2026-01-01',
        appliedTo: '2026-07-01',
        salaryMin: '90000',
        skill: 'react',
        resumeId: 'resume-1',
      }).success,
    ).toBe(true)
  })
})

describe('goalFormSchema', () => {
  it('rejects end date before start date', () => {
    expect(
      goalFormSchema.safeParse({
        metric: 'APPLICATIONS_PER_WEEK',
        label: '',
        targetValue: '5',
        periodStart: '2026-07-10',
        periodEnd: '2026-07-01',
      }).success,
    ).toBe(false)
  })
})

describe('userSkillFormSchema', () => {
  it('requires skill name and proficiency', () => {
    expect(userSkillFormSchema.safeParse({ skillName: '', proficiency: '', yearsUsed: '' }).success).toBe(
      false,
    )
    expect(
      userSkillFormSchema.safeParse({
        skillName: 'TypeScript',
        proficiency: 'ADVANCED',
        yearsUsed: '4',
      }).success,
    ).toBe(true)
  })
})
