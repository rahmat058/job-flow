import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../app/generated/prisma/client'
import type {
  ApplicationPriority,
  EmploymentType,
  RemotePreference,
  RemoteType,
} from '../app/generated/prisma/client'
import { DEFAULT_JOB_SOURCES, DEFAULT_STAGES } from '../lib/onboarding/defaults'
import { BULK_SEED_COUNT, repairBrokenCompanyLogos, seedBulkDemoData } from './seed-bulk'
import {
  DEFAULT_SKILLS,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  endOfWeek,
  SEED_IDS as IDS,
  startOfWeek,
} from './seed/constants'
import { verifySeedCoverage } from './seed/verify'

/**
 * Seed uses Accelerate URL at runtime (same as `lib/prisma.ts`).
 * Prefer `pnpm db:push` / migrate before seeding.
 *
 * Demo login: demo@jobflow.dev / JobFlowDemo1!
 *
 * Goal: at least one demo row in every Prisma model for local / portfolio demos.
 */

async function seedDefaultStages(prisma: PrismaClient, userId: string) {
  for (const stage of DEFAULT_STAGES) {
    await prisma.applicationStage.upsert({
      where: { userId_slug: { userId, slug: stage.slug } },
      create: { userId, ...stage },
      update: {
        name: stage.name,
        color: stage.color,
        sortOrder: stage.sortOrder,
        isDefault: stage.isDefault,
        isTerminal: stage.isTerminal,
      },
    })
  }
}

async function seedDefaultJobSources(prisma: PrismaClient, userId: string) {
  for (const source of DEFAULT_JOB_SOURCES) {
    await prisma.jobSource.upsert({
      where: { userId_slug: { userId, slug: source.slug } },
      create: { userId, name: source.name, slug: source.slug, isSystem: true },
      update: { name: source.name, isSystem: true },
    })
  }
}

async function seedSkills(prisma: PrismaClient) {
  for (const skill of DEFAULT_SKILLS) {
    await prisma.skill.upsert({
      where: { slug: skill.slug },
      create: skill,
      update: { name: skill.name, category: skill.category },
    })
  }
}

async function main() {
  const accelerateUrl = process.env.DATABASE_ACCELERATE_URL
  if (!accelerateUrl) {
    throw new Error('DATABASE_ACCELERATE_URL is required for seed')
  }

  const prisma = new PrismaClient({ accelerateUrl })

  console.info('JobFlow seed: full-schema demo rows (every model ≥ 1)…')

  // ── Catalog ───────────────────────────────────────────────────────────────
  await seedSkills(prisma)

  // ── User + UserProfile ────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12)

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    create: {
      email: DEMO_EMAIL,
      name: 'Demo Seeker',
      passwordHash,
      emailVerified: true,
      timezone: 'UTC',
      dateFormat: 'MMM_D_YYYY',
      timeFormat: 'h_mm_a',
      image: null,
      profile: {
        create: {
          professionalTitle: 'Full-Stack Developer',
          currentLocation: 'Remote',
          preferredLocations: ['Remote', 'Berlin', 'Amsterdam'],
          remotePreference: 'REMOTE' satisfies RemotePreference,
          yearsOfExperience: 4,
          primaryTechnologies: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
          targetRoles: ['Full-Stack Engineer', 'Frontend Engineer'],
          expectedSalaryMin: 70000,
          expectedSalaryMax: 95000,
          expectedSalaryCurrency: 'USD',
          preferredEmploymentType: 'FULL_TIME' satisfies EmploymentType,
          bio: 'JobFlow demo account for local development.',
          linkedInUrl: 'https://linkedin.com/in/demo-jobflow',
          githubUrl: 'https://github.com/demo-jobflow',
          portfolioUrl: 'https://demo-jobflow.example',
        },
      },
    },
    update: {
      name: 'Demo Seeker',
      passwordHash,
      emailVerified: true,
      timezone: 'UTC',
      dateFormat: 'MMM_D_YYYY',
      timeFormat: 'h_mm_a',
      profile: {
        upsert: {
          create: {
            professionalTitle: 'Full-Stack Developer',
            currentLocation: 'Remote',
            preferredLocations: ['Remote', 'Berlin', 'Amsterdam'],
            remotePreference: 'REMOTE',
            yearsOfExperience: 4,
            primaryTechnologies: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
            targetRoles: ['Full-Stack Engineer', 'Frontend Engineer'],
            expectedSalaryMin: 70000,
            expectedSalaryMax: 95000,
            expectedSalaryCurrency: 'USD',
            preferredEmploymentType: 'FULL_TIME',
            bio: 'JobFlow demo account for local development.',
            linkedInUrl: 'https://linkedin.com/in/demo-jobflow',
            githubUrl: 'https://github.com/demo-jobflow',
            portfolioUrl: 'https://demo-jobflow.example',
          },
          update: {
            professionalTitle: 'Full-Stack Developer',
            currentLocation: 'Remote',
            preferredLocations: ['Remote', 'Berlin', 'Amsterdam'],
            remotePreference: 'REMOTE',
            yearsOfExperience: 4,
            primaryTechnologies: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
            targetRoles: ['Full-Stack Engineer', 'Frontend Engineer'],
            expectedSalaryMin: 70000,
            expectedSalaryMax: 95000,
            expectedSalaryCurrency: 'USD',
            preferredEmploymentType: 'FULL_TIME',
            bio: 'JobFlow demo account for local development.',
            linkedInUrl: 'https://linkedin.com/in/demo-jobflow',
            githubUrl: 'https://github.com/demo-jobflow',
            portfolioUrl: 'https://demo-jobflow.example',
          },
        },
      },
    },
  })

  // ── Auth.js Account / Session / VerificationToken ─────────────────────────
  await prisma.account.upsert({
    where: {
      provider_providerAccountId: {
        provider: 'credentials',
        providerAccountId: user.id,
      },
    },
    create: {
      id: IDS.account,
      userId: user.id,
      type: 'credentials',
      provider: 'credentials',
      providerAccountId: user.id,
    },
    update: {
      userId: user.id,
      type: 'credentials',
    },
  })

  await prisma.session.upsert({
    where: { sessionToken: 'seed-demo-session-token' },
    create: {
      id: IDS.session,
      sessionToken: 'seed-demo-session-token',
      userId: user.id,
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    update: {
      userId: user.id,
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  await prisma.verificationToken.upsert({
    where: {
      identifier_token: {
        identifier: `seed:email-verify:${DEMO_EMAIL}`,
        token: 'seed-verification-token-hash',
      },
    },
    create: {
      identifier: `seed:email-verify:${DEMO_EMAIL}`,
      token: 'seed-verification-token-hash',
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    update: {
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  })

  // ── Stages + sources ──────────────────────────────────────────────────────
  await seedDefaultStages(prisma, user.id)
  await seedDefaultJobSources(prisma, user.id)

  // ── UserSkill ─────────────────────────────────────────────────────────────
  const skills = await prisma.skill.findMany({
    where: { slug: { in: DEFAULT_SKILLS.map((s) => s.slug) } },
  })

  for (const skill of skills) {
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId: user.id, skillId: skill.id } },
      create: {
        userId: user.id,
        skillId: skill.id,
        proficiency:
          skill.slug === 'typescript' || skill.slug === 'react' ? 'ADVANCED' : 'INTERMEDIATE',
        yearsUsed: skill.slug === 'typescript' ? 4 : 3,
      },
      update: {
        proficiency:
          skill.slug === 'typescript' || skill.slug === 'react' ? 'ADVANCED' : 'INTERMEDIATE',
      },
    })
  }

  const typescript = skills.find((s) => s.slug === 'typescript')
  const react = skills.find((s) => s.slug === 'react')

  const stages = await prisma.applicationStage.findMany({ where: { userId: user.id } })
  const stageBySlug = Object.fromEntries(stages.map((s) => [s.slug, s]))
  const appliedStage = stageBySlug['applied']
  const interviewStage = stageBySlug['interview']
  const linkedIn = await prisma.jobSource.findUniqueOrThrow({
    where: { userId_slug: { userId: user.id, slug: 'linkedin' } },
  })

  if (!appliedStage || !interviewStage) {
    throw new Error('Default stages missing after seed — check ApplicationStage defaults')
  }

  // ── Company + Contact ─────────────────────────────────────────────────────
  const company = await prisma.company.upsert({
    where: { id: IDS.company },
    create: {
      id: IDS.company,
      userId: user.id,
      name: 'Acme Labs',
      logoUrl:
        'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=128&h=128&q=80',
      website: 'https://acme.example',
      linkedInUrl: 'https://linkedin.com/company/acme-labs',
      industry: 'Software',
      size: '51-200',
      headquarters: 'Berlin, DE',
      description: 'Demo company for JobFlow seed data.',
      careersPage: 'https://acme.example/careers',
      notes: 'Strong TypeScript hiring signal.',
    },
    update: {
      name: 'Acme Labs',
      logoUrl:
        'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=128&h=128&q=80',
      website: 'https://acme.example',
      industry: 'Software',
      notes: 'Strong TypeScript hiring signal.',
    },
  })

  const contact = await prisma.contact.upsert({
    where: { id: IDS.contact },
    create: {
      id: IDS.contact,
      userId: user.id,
      companyId: company.id,
      fullName: 'Sarah Ahmed',
      jobTitle: 'Technical Recruiter',
      email: 'sarah@acme.example',
      phone: '+49 30 0000000',
      contactType: 'RECRUITER',
      linkedInUrl: 'https://linkedin.com/in/sarah-ahmed-demo',
      notes: 'Responsive; prefers morning interviews CET.',
    },
    update: {
      fullName: 'Sarah Ahmed',
      jobTitle: 'Technical Recruiter',
      companyId: company.id,
      phone: '+49 30 0000000',
    },
  })

  // ── Resume + Cover letter (+ versions) before Application FKs ─────────────
  const resume = await prisma.resume.upsert({
    where: { id: IDS.resume },
    create: {
      id: IDS.resume,
      userId: user.id,
      name: 'Primary resume',
      targetRole: 'Full-Stack Engineer',
      notes: 'General software engineering resume.',
    },
    update: {
      name: 'Primary resume',
      targetRole: 'Full-Stack Engineer',
    },
  })

  const resumeVersion = await prisma.resumeVersion.upsert({
    where: { id: IDS.resumeVersion },
    create: {
      id: IDS.resumeVersion,
      resumeId: resume.id,
      version: 'v1.0',
      fileName: 'demo-seeker-resume.pdf',
      fileUrl: 'https://files.example/jobflow/demo-seeker-resume.pdf',
      content:
        'Demo Seeker — Full-Stack Developer.\nSkills: TypeScript, React, Next.js, PostgreSQL, Prisma.\nExperience building job-tracking SaaS products.',
      notes: 'Baseline version linked to Acme application.',
    },
    update: {
      resumeId: resume.id,
      version: 'v1.0',
      content:
        'Demo Seeker — Full-Stack Developer.\nSkills: TypeScript, React, Next.js, PostgreSQL, Prisma.\nExperience building job-tracking SaaS products.',
    },
  })

  const coverLetter = await prisma.coverLetter.upsert({
    where: { id: IDS.coverLetter },
    create: {
      id: IDS.coverLetter,
      userId: user.id,
      name: 'General product cover letter',
      tags: ['fullstack', 'remote', 'saas'],
    },
    update: {
      name: 'General product cover letter',
      tags: ['fullstack', 'remote', 'saas'],
    },
  })

  const coverLetterVersion = await prisma.coverLetterVersion.upsert({
    where: { id: IDS.coverLetterVersion },
    create: {
      id: IDS.coverLetterVersion,
      coverLetterId: coverLetter.id,
      version: 'v1.0',
      content:
        'Hello Acme hiring team — I am excited about the Senior Full-Stack Engineer role. I build TypeScript/React products with strong product sense and ownership.',
      notes: 'Tailored lightly for Acme Labs.',
    },
    update: {
      coverLetterId: coverLetter.id,
      version: 'v1.0',
      content:
        'Hello Acme hiring team — I am excited about the Senior Full-Stack Engineer role. I build TypeScript/React products with strong product sense and ownership.',
    },
  })

  await prisma.resumeVersion.upsert({
    where: { id: IDS.resumeVersion2 },
    create: {
      id: IDS.resumeVersion2,
      resumeId: resume.id,
      version: 'v1.1',
      fileName: 'demo-seeker-resume-frontend.pdf',
      fileUrl: 'https://files.example/jobflow/demo-seeker-resume-v1.1.pdf',
      content:
        'Demo Seeker — Frontend-leaning Full-Stack.\nSkills: TypeScript, React, Next.js, accessibility, design systems.',
      notes: 'Slightly frontend-weighted variant for UI-heavy roles.',
    },
    update: {
      resumeId: resume.id,
      version: 'v1.1',
      content:
        'Demo Seeker — Frontend-leaning Full-Stack.\nSkills: TypeScript, React, Next.js, accessibility, design systems.',
    },
  })

  // ── Application ───────────────────────────────────────────────────────────
  const application = await prisma.application.upsert({
    where: { id: IDS.application },
    create: {
      id: IDS.application,
      userId: user.id,
      companyId: company.id,
      stageId: interviewStage.id,
      jobSourceId: linkedIn.id,
      resumeVersionId: resumeVersion.id,
      coverLetterVersionId: coverLetterVersion.id,
      jobTitle: 'Senior Full-Stack Engineer',
      jobUrl: 'https://acme.example/careers/fullstack',
      jobDescription: 'Build JobFlow-like products with Next.js and PostgreSQL.',
      requirements: 'TypeScript, React, Node.js, relational SQL',
      responsibilities: 'Own features end-to-end; improve pipeline analytics',
      benefits: 'Remote-first, learning budget',
      location: 'Remote',
      remoteType: 'REMOTE' satisfies RemoteType,
      employmentType: 'FULL_TIME' satisfies EmploymentType,
      salaryMin: 80000,
      salaryMax: 110000,
      salaryCurrency: 'USD',
      appliedAt: new Date(),
      closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      priority: 'HIGH' satisfies ApplicationPriority,
      personalNotes: 'Seeded sample application for dashboard/pipeline demos.',
    },
    update: {
      stageId: interviewStage.id,
      jobTitle: 'Senior Full-Stack Engineer',
      companyId: company.id,
      jobSourceId: linkedIn.id,
      resumeVersionId: resumeVersion.id,
      coverLetterVersionId: coverLetterVersion.id,
      priority: 'HIGH',
    },
  })

  await prisma.applicationContact.upsert({
    where: {
      applicationId_contactId: {
        applicationId: application.id,
        contactId: contact.id,
      },
    },
    create: {
      applicationId: application.id,
      contactId: contact.id,
      roleNote: 'Primary recruiter',
    },
    update: { roleNote: 'Primary recruiter' },
  })

  // ── ApplicationSkill ──────────────────────────────────────────────────────
  if (typescript) {
    await prisma.applicationSkill.upsert({
      where: {
        applicationId_skillId_kind: {
          applicationId: application.id,
          skillId: typescript.id,
          kind: 'REQUIRED',
        },
      },
      create: {
        applicationId: application.id,
        skillId: typescript.id,
        kind: 'REQUIRED',
      },
      update: {},
    })
  }
  if (react) {
    await prisma.applicationSkill.upsert({
      where: {
        applicationId_skillId_kind: {
          applicationId: application.id,
          skillId: react.id,
          kind: 'PREFERRED',
        },
      },
      create: {
        applicationId: application.id,
        skillId: react.id,
        kind: 'PREFERRED',
      },
      update: {},
    })
  }

  // ── Status history + activity (reset seed rows to avoid duplicates) ────────
  await prisma.applicationStatusHistory.deleteMany({
    where: { applicationId: application.id },
  })
  await prisma.applicationStatusHistory.create({
    data: {
      id: IDS.statusHistory,
      userId: user.id,
      applicationId: application.id,
      fromStageId: appliedStage.id,
      toStageId: interviewStage.id,
      note: 'Moved to interview stage (seed)',
    },
  })

  await prisma.applicationActivity.deleteMany({
    where: { applicationId: application.id },
  })
  await prisma.applicationActivity.createMany({
    data: [
      {
        id: IDS.activityCreated,
        userId: user.id,
        applicationId: application.id,
        type: 'APPLICATION_CREATED',
        title: 'Application created',
        description: 'Seeded demo application',
        metadata: { source: 'seed' },
      },
      {
        id: IDS.activityStatus,
        userId: user.id,
        applicationId: application.id,
        type: 'STATUS_CHANGED',
        title: 'Status changed to Interview',
        description: 'Applied → Interview',
        metadata: { from: 'applied', to: 'interview' },
      },
      {
        id: IDS.activityInterview,
        userId: user.id,
        applicationId: application.id,
        type: 'INTERVIEW_SCHEDULED',
        title: 'Interview scheduled: Technical interview',
        description: 'Type: technical',
        metadata: { source: 'seed' },
      },
      {
        id: IDS.activityNote,
        userId: user.id,
        applicationId: application.id,
        type: 'NOTE_ADDED',
        title: 'Culture fit notes',
        description: 'Acme values ownership and clear writing.',
        metadata: { source: 'seed' },
      },
      {
        id: IDS.activityContact,
        userId: user.id,
        applicationId: application.id,
        type: 'RECRUITER_CONTACTED',
        title: 'Contact linked: Sarah Ahmed',
        description: 'Primary recruiter',
        metadata: { source: 'seed' },
      },
    ],
  })

  // ── Interview + participant ───────────────────────────────────────────────
  const interview = await prisma.interview.upsert({
    where: { id: IDS.interview },
    create: {
      id: IDS.interview,
      userId: user.id,
      applicationId: application.id,
      title: 'Technical interview',
      type: 'TECHNICAL',
      scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      timezone: 'UTC',
      meetingUrl: 'https://meet.example/jobflow-demo',
      location: 'Google Meet',
      preparationNotes: 'Review system design and recent Next.js work.',
      interviewNotes: null,
      result: 'PENDING',
      checklistResearchCompany: true,
      checklistReviewJd: true,
      checklistPrepareIntroduction: false,
      checklistReviewCv: true,
      checklistPracticeBehavioral: false,
      checklistPrepareQuestions: true,
    },
    update: {
      title: 'Technical interview',
      applicationId: application.id,
      type: 'TECHNICAL',
      checklistResearchCompany: true,
      checklistReviewJd: true,
    },
  })

  await prisma.interviewParticipant.upsert({
    where: { id: IDS.interviewParticipant },
    create: {
      id: IDS.interviewParticipant,
      interviewId: interview.id,
      contactId: contact.id,
      displayName: 'Sarah Ahmed',
      role: 'Recruiter / interviewer intro',
    },
    update: {
      interviewId: interview.id,
      contactId: contact.id,
      displayName: 'Sarah Ahmed',
      role: 'Recruiter / interviewer intro',
    },
  })

  // ── Task + Reminder ───────────────────────────────────────────────────────
  const task = await prisma.task.upsert({
    where: { id: IDS.task },
    create: {
      id: IDS.task,
      userId: user.id,
      applicationId: application.id,
      title: 'Send recruiter follow-up',
      description: 'Thank Sarah and confirm interview logistics.',
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      reminderAt: new Date(Date.now() + 20 * 60 * 60 * 1000),
      priority: 'HIGH',
      status: 'PENDING',
    },
    update: {
      title: 'Send recruiter follow-up',
      status: 'PENDING',
      applicationId: application.id,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  })

  await prisma.task.upsert({
    where: { id: IDS.taskOverdue },
    create: {
      id: IDS.taskOverdue,
      userId: user.id,
      applicationId: application.id,
      title: 'Update CV for Acme',
      description: 'Overdue seed task for dashboard highlighting.',
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      priority: 'MEDIUM',
      status: 'PENDING',
    },
    update: {
      title: 'Update CV for Acme',
      status: 'PENDING',
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      applicationId: application.id,
    },
  })

  await prisma.reminder.upsert({
    where: { id: IDS.reminder },
    create: {
      id: IDS.reminder,
      userId: user.id,
      taskId: task.id,
      applicationId: application.id,
      interviewId: interview.id,
      title: 'Follow up before interview',
      remindAt: new Date(Date.now() + 20 * 60 * 60 * 1000),
      isSent: false,
    },
    update: {
      taskId: task.id,
      applicationId: application.id,
      interviewId: interview.id,
      title: 'Follow up before interview',
      remindAt: new Date(Date.now() + 20 * 60 * 60 * 1000),
      isSent: false,
    },
  })

  // ── Notes (application / company / contact / interview) ───────────────────
  await prisma.note.upsert({
    where: { id: IDS.noteApp },
    create: {
      id: IDS.noteApp,
      userId: user.id,
      entityType: 'APPLICATION',
      applicationId: application.id,
      title: 'Culture fit notes',
      content:
        '## Acme culture\n\n- Ownership\n- Clear writing\n- [ ] Prep analytics story\n\n`highlight pipeline work`',
    },
    update: {
      entityType: 'APPLICATION',
      applicationId: application.id,
      title: 'Culture fit notes',
      content:
        '## Acme culture\n\n- Ownership\n- Clear writing\n- [ ] Prep analytics story\n\n`highlight pipeline work`',
    },
  })
  await prisma.note.upsert({
    where: { id: IDS.noteCompany },
    create: {
      id: IDS.noteCompany,
      userId: user.id,
      entityType: 'COMPANY',
      companyId: company.id,
      title: 'Company research',
      content: 'Remote-first SaaS. Strong TypeScript hiring signal.',
    },
    update: {
      entityType: 'COMPANY',
      companyId: company.id,
      title: 'Company research',
    },
  })
  await prisma.note.upsert({
    where: { id: IDS.noteContact },
    create: {
      id: IDS.noteContact,
      userId: user.id,
      entityType: 'CONTACT',
      contactId: contact.id,
      title: 'Recruiter tip',
      content: 'Prefers morning interviews CET. Responsive on LinkedIn.',
    },
    update: {
      entityType: 'CONTACT',
      contactId: contact.id,
      title: 'Recruiter tip',
    },
  })
  await prisma.note.upsert({
    where: { id: IDS.noteInterview },
    create: {
      id: IDS.noteInterview,
      userId: user.id,
      entityType: 'INTERVIEW',
      interviewId: interview.id,
      title: 'Prep checklist',
      content: '- Review system design\n- Refresh Postgres indexing\n- [x] Research company',
    },
    update: {
      entityType: 'INTERVIEW',
      interviewId: interview.id,
      title: 'Prep checklist',
    },
  })

  // ── Notifications (all types) ─────────────────────────────────────────────
  const notificationSeeds = [
    {
      id: IDS.notificationInterview,
      type: 'INTERVIEW' as const,
      title: 'Upcoming technical interview',
      body: 'Acme Labs technical interview is in 3 days. Prep checklist is partially complete.',
      href: `/interviews/${IDS.interview}`,
    },
    {
      id: IDS.notificationDeadline,
      type: 'DEADLINE' as const,
      title: 'Deadline approaching: Senior Full-Stack Engineer',
      body: 'Acme Labs · closes soon',
      href: `/applications/${IDS.application}`,
    },
    {
      id: IDS.notificationFollowUp,
      type: 'FOLLOW_UP' as const,
      title: 'Follow up: Senior Full-Stack Engineer',
      body: 'Acme Labs · Interview — seed follow-up reminder',
      href: `/applications/${IDS.application}`,
    },
    {
      id: IDS.notificationReminder,
      type: 'REMINDER' as const,
      title: 'Overdue task: Update CV for Acme',
      body: 'Past due — seed overdue task',
      href: `/tasks/${IDS.taskOverdue}`,
    },
    {
      id: IDS.notificationSystem,
      type: 'SYSTEM' as const,
      title: 'Welcome to JobFlow',
      body: 'Your demo workspace is seeded and ready for testing.',
      href: '/dashboard',
    },
  ]

  for (const n of notificationSeeds) {
    await prisma.notification.upsert({
      where: { id: n.id },
      create: {
        id: n.id,
        userId: user.id,
        type: n.type,
        title: n.title,
        body: n.body,
        applicationId: application.id,
        href: n.href,
        isRead: false,
      },
      update: {
        type: n.type,
        title: n.title,
        body: n.body,
        applicationId: application.id,
        href: n.href,
        isRead: false,
      },
    })
  }

  // ── SavedView ─────────────────────────────────────────────────────────────
  await prisma.savedView.upsert({
    where: { userId_name: { userId: user.id, name: 'Active pipeline' } },
    create: {
      id: IDS.savedView,
      userId: user.id,
      name: 'Active pipeline',
      isDefault: true,
      filters: {
        priority: 'HIGH',
        remoteType: 'REMOTE',
      },
    },
    update: {
      isDefault: true,
      filters: {
        priority: 'HIGH',
        remoteType: 'REMOTE',
      },
    },
  })

  // ── JobSearchGoal ─────────────────────────────────────────────────────────
  await prisma.jobSearchGoal.upsert({
    where: { id: IDS.goalApps },
    create: {
      id: IDS.goalApps,
      userId: user.id,
      metric: 'APPLICATIONS_PER_WEEK',
      label: 'Applications this week',
      targetValue: 10,
      currentValue: 1,
      periodStart: startOfWeek(new Date()),
      periodEnd: endOfWeek(new Date()),
    },
    update: {
      targetValue: 10,
      currentValue: 1,
      periodStart: startOfWeek(new Date()),
      periodEnd: endOfWeek(new Date()),
    },
  })
  await prisma.jobSearchGoal.upsert({
    where: { id: IDS.goalContacts },
    create: {
      id: IDS.goalContacts,
      userId: user.id,
      metric: 'RECRUITER_CONTACTS_PER_WEEK',
      label: 'Recruiter contacts this week',
      targetValue: 5,
      currentValue: 1,
      periodStart: startOfWeek(new Date()),
      periodEnd: endOfWeek(new Date()),
    },
    update: {
      targetValue: 5,
      currentValue: 1,
      periodStart: startOfWeek(new Date()),
      periodEnd: endOfWeek(new Date()),
    },
  })

  // ── AIAnalysis (Phase 3 sample output) ─────────────────────────────────────
  await prisma.aIAnalysis.upsert({
    where: { id: IDS.aiAnalysis },
    create: {
      id: IDS.aiAnalysis,
      userId: user.id,
      applicationId: application.id,
      type: 'SKILL_GAP',
      model: 'seed-demo',
      input: {
        jobTitle: application.jobTitle,
        requirements: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
        userSkills: skills.map((s) => s.name),
      },
      output: {
        strengths: ['TypeScript', 'React', 'Next.js'],
        gaps: ['System design depth'],
        suggestions: [
          'Prepare a short ownership story around shipping an analytics dashboard.',
          'Refresh Postgres indexing basics before the technical round.',
        ],
        disclaimer: 'Assistive recommendation only — does not invent experience.',
      },
    },
    update: {
      applicationId: application.id,
      type: 'SKILL_GAP',
      model: 'seed-demo',
      output: {
        strengths: ['TypeScript', 'React', 'Next.js'],
        gaps: ['System design depth'],
        suggestions: [
          'Prepare a short ownership story around shipping an analytics dashboard.',
          'Refresh Postgres indexing basics before the technical round.',
        ],
        disclaimer: 'Assistive recommendation only — does not invent experience.',
      },
    },
  })

  const allSources = await prisma.jobSource.findMany({
    where: { userId: user.id },
    select: { id: true },
  })

  await seedBulkDemoData(prisma, user.id, {
    stageIds: stages.map((s) => s.id),
    sourceIds: allSources.map((s) => s.id),
  })

  const repairedLogos = await repairBrokenCompanyLogos(prisma)
  const coverage = await verifySeedCoverage(prisma)

  console.info('Seed complete — demo rows across all models.')
  console.info(`  Demo user: ${DEMO_EMAIL}`)
  console.info(`  Password:  ${DEMO_PASSWORD}`)
  console.info(`  Stages:   ${DEFAULT_STAGES.length}`)
  console.info(`  Sources:  ${DEFAULT_JOB_SOURCES.length}`)
  console.info(`  Bulk set: ${BULK_SEED_COUNT} companies + contacts + applications (Unsplash logos)`)
  if (repairedLogos > 0) {
    console.info(`  Repaired broken logo URLs: ${repairedLogos}`)
  }
  console.info('  Table coverage:')
  for (const [label, n] of Object.entries(coverage.counts)) {
    console.info(`    ${label}: ${n}`)
  }
  if (!coverage.ok) {
    throw new Error(`Seed incomplete — missing rows for: ${coverage.missing.join(', ')}`)
  }

  await prisma.$disconnect()
}

main().catch(async (error) => {
  console.error(error)
  process.exit(1)
})
