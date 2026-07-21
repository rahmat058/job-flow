import type {
  ApplicationPriority,
  EmploymentType,
  PrismaClient,
  RemoteType,
} from '../app/generated/prisma/client'

/** Stable Unsplash office / brand-style photos (no API key). */
const UNSPLASH_PHOTOS = [
  'photo-1497366216548-37526070297c',
  'photo-1497366754035-f200968a6e72',
  'photo-1486406146926-c627a92ad1ab',
  'photo-1497215728101-856f4ea42174',
  'photo-1556761175-5973dc0f32e7',
  'photo-1460925895917-afdab827c52f',
  'photo-1549923746-c502d488b3ea',
  'photo-1522071820081-009f0129c71c',
  'photo-1517245386807-bb43f82c33c4',
  'photo-1504384308090-c894fdcc538d',
  'photo-1519389950473-47ba0277781c',
  'photo-1553877522-43269d4ea984',
  'photo-1560179707-f14e90ef3623',
  'photo-1542744173-8e7e53415bb0',
  'photo-1573164713714-d95e436ab8d6',
  'photo-1600880292203-757bb62b4baf',
  'photo-1559136555-9303baea8ebd',
  'photo-1486312338219-ce68d2c6f44d',
  'photo-1454165804606-c3d57bc86b40',
  'photo-1552664730-d307ca884978',
  'photo-1560264280-88b68371db39',
  'photo-1573164713988-8665fc963095',
  'photo-1543269865-cbf427effbad',
  'photo-1516321318423-f06f85e504b3',
  'photo-1507679799987-c73779587ccf',
  'photo-1556761175-b413da4baf72',
  'photo-1551836022-d5d88e9218df',
  'photo-1556157382-97eda2d62296',
  'photo-1596526131083-e8c633c948d2',
  'photo-1581091226825-a6a2a5aee158',
] as const

const COMPANY_PREFIXES = [
  'North',
  'Blue',
  'Bright',
  'Cloud',
  'Crystal',
  'Delta',
  'Echo',
  'Forge',
  'Green',
  'Harbor',
  'Iron',
  'Jade',
  'Kinetic',
  'Lumen',
  'Mercury',
  'Nova',
  'Orbit',
  'Prism',
  'Quantum',
  'River',
  'Summit',
  'Tide',
  'Urban',
  'Vertex',
  'Willow',
] as const

const COMPANY_SUFFIXES = [
  'Labs',
  'Systems',
  'Software',
  'Digital',
  'Works',
  'Studio',
  'Dynamics',
  'Analytics',
  'Networks',
  'Solutions',
  'Technologies',
  'AI',
  'Cloud',
  'Data',
  'Platform',
  'Group',
  'Ventures',
  'Partners',
  'Collective',
  'HQ',
] as const

const INDUSTRIES = [
  'Software',
  'FinTech',
  'HealthTech',
  'E-commerce',
  'Cybersecurity',
  'DevTools',
  'EdTech',
  'Climate Tech',
  'Media',
  'Logistics',
] as const

const LOCATIONS = [
  'Berlin, DE',
  'Amsterdam, NL',
  'London, UK',
  'Lisbon, PT',
  'Barcelona, ES',
  'Paris, FR',
  'Dublin, IE',
  'Stockholm, SE',
  'Toronto, CA',
  'Austin, US',
  'Remote',
  'New York, US',
] as const

const SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'] as const

const JOB_TITLES = [
  'Frontend Engineer',
  'Full-Stack Engineer',
  'Backend Engineer',
  'Senior React Engineer',
  'Platform Engineer',
  'Product Engineer',
  'Software Engineer',
  'Staff Engineer',
  'TypeScript Developer',
  'Next.js Engineer',
] as const

const PRIORITIES: ApplicationPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const REMOTE_TYPES: RemoteType[] = ['REMOTE', 'HYBRID', 'ONSITE']
const EMPLOYMENT_TYPES: EmploymentType[] = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'FREELANCE',
]

const FIRST_NAMES = [
  'Alex',
  'Jordan',
  'Sam',
  'Casey',
  'Riley',
  'Morgan',
  'Taylor',
  'Quinn',
  'Avery',
  'Jamie',
  'Cameron',
  'Reese',
  'Drew',
  'Skyler',
  'Parker',
] as const

const LAST_NAMES = [
  'Nguyen',
  'Patel',
  'Garcia',
  'Kim',
  'Silva',
  'Andersson',
  'Müller',
  'Kowalski',
  'Okafor',
  'Chen',
  'Rossi',
  'Ibrahim',
  'Sato',
  'Costa',
  'Brown',
] as const

export const BULK_SEED_COUNT = 200
export const BULK_ID_PREFIX = 'seed-bulk-'

export function unsplashCompanyLogo(index: number) {
  const photo = UNSPLASH_PHOTOS[index % UNSPLASH_PHOTOS.length]
  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=128&h=128&q=80`
}

/** Rewrite known-dead Unsplash logo URLs left in older seeds. */
export async function repairBrokenCompanyLogos(prisma: PrismaClient) {
  const replacements: [string, string][] = [
    [
      'photo-1551434678-e076c223a692c',
      'photo-1549923746-c502d488b3ea',
    ],
    [
      'photo-1560179707-f14e85cef26f',
      'photo-1560179707-f14e90ef3623',
    ],
  ]

  let updated = 0
  for (const [from, to] of replacements) {
    const rows = await prisma.company.findMany({
      where: { logoUrl: { contains: from } },
      select: { id: true, logoUrl: true },
    })
    for (const row of rows) {
      if (!row.logoUrl) continue
      await prisma.company.update({
        where: { id: row.id },
        data: { logoUrl: row.logoUrl.replaceAll(from, to) },
      })
      updated += 1
    }
  }
  return updated
}

function companyName(index: number) {
  const prefix = COMPANY_PREFIXES[index % COMPANY_PREFIXES.length]
  const suffix = COMPANY_SUFFIXES[Math.floor(index / COMPANY_PREFIXES.length) % COMPANY_SUFFIXES.length]
  const n = index + 1
  return `${prefix} ${suffix} ${n}`
}

function slugPart(index: number) {
  return String(index + 1).padStart(3, '0')
}

/**
 * Inserts 200 companies (Unsplash logos), contacts, and applications for the demo user.
 * Idempotent: deletes previous `seed-bulk-*` rows for that user first.
 */
export async function seedBulkDemoData(
  prisma: PrismaClient,
  userId: string,
  options: {
    stageIds: string[]
    sourceIds: string[]
  },
) {
  const { stageIds, sourceIds } = options
  if (stageIds.length === 0 || sourceIds.length === 0) {
    throw new Error('seedBulkDemoData requires stages and job sources')
  }

  console.info(`JobFlow seed: bulk demo set (${BULK_SEED_COUNT} companies + applications)…`)

  // Children first (applications → companies)
  await prisma.applicationActivity.deleteMany({
    where: { userId, applicationId: { startsWith: BULK_ID_PREFIX } },
  })
  await prisma.applicationStatusHistory.deleteMany({
    where: { userId, applicationId: { startsWith: BULK_ID_PREFIX } },
  })
  await prisma.application.deleteMany({
    where: { userId, id: { startsWith: BULK_ID_PREFIX } },
  })
  await prisma.contact.deleteMany({
    where: { userId, id: { startsWith: BULK_ID_PREFIX } },
  })
  await prisma.company.deleteMany({
    where: { userId, id: { startsWith: BULK_ID_PREFIX } },
  })

  const now = Date.now()
  const companies = Array.from({ length: BULK_SEED_COUNT }, (_, index) => {
    const id = `${BULK_ID_PREFIX}company-${slugPart(index)}`
    const name = companyName(index)
    const industry = INDUSTRIES[index % INDUSTRIES.length]
    const headquarters = LOCATIONS[index % LOCATIONS.length]
    const domain = `bulk${slugPart(index)}.example`
    return {
      id,
      userId,
      name,
      logoUrl: unsplashCompanyLogo(index),
      website: `https://${domain}`,
      linkedInUrl: `https://linkedin.com/company/${domain.replace('.', '-')}`,
      industry,
      size: SIZES[index % SIZES.length],
      headquarters,
      description: `${name} is a seeded ${industry} company for JobFlow demos.`,
      careersPage: `https://${domain}/careers`,
      notes: index % 5 === 0 ? 'High priority target employer.' : null,
    }
  })

  await prisma.company.createMany({ data: companies })

  const contacts = companies.map((company, index) => {
    const first = FIRST_NAMES[index % FIRST_NAMES.length]
    const last = LAST_NAMES[index % LAST_NAMES.length]
    return {
      id: `${BULK_ID_PREFIX}contact-${slugPart(index)}`,
      userId,
      companyId: company.id,
      fullName: `${first} ${last}`,
      jobTitle: index % 3 === 0 ? 'Technical Recruiter' : 'Hiring Manager',
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${company.website.replace('https://', '')}`,
      phone: `+1 555 ${String(1000 + index).slice(-4)}`,
      linkedInUrl: `https://linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase()}-${slugPart(index)}`,
      contactType: index % 3 === 0 ? ('RECRUITER' as const) : ('HIRING_MANAGER' as const),
      notes: null as string | null,
    }
  })

  await prisma.contact.createMany({ data: contacts })

  const applications = companies.map((company, index) => {
    const stageId = stageIds[index % stageIds.length]!
    const jobSourceId = sourceIds[index % sourceIds.length]!
    const remoteType = REMOTE_TYPES[index % REMOTE_TYPES.length]!
    const employmentType = EMPLOYMENT_TYPES[index % EMPLOYMENT_TYPES.length]!
    const appliedAt = new Date(now - (index % 90) * 24 * 60 * 60 * 1000)
    const title = JOB_TITLES[index % JOB_TITLES.length]!
    return {
      id: `${BULK_ID_PREFIX}app-${slugPart(index)}`,
      userId,
      companyId: company.id,
      stageId,
      jobSourceId,
      jobTitle: title,
      jobUrl: `${company.website}/careers/${title.toLowerCase().replace(/\s+/g, '-')}`,
      jobDescription: `Join ${company.name} as a ${title}. Seeded demo role for pipeline and list UIs.`,
      requirements: 'TypeScript, React, Next.js, relational databases',
      location: company.headquarters,
      remoteType,
      employmentType,
      salaryMin: 70000 + (index % 8) * 5000,
      salaryMax: 95000 + (index % 8) * 5000,
      salaryCurrency: 'USD',
      appliedAt,
      priority: PRIORITIES[index % PRIORITIES.length]!,
      personalNotes: index % 7 === 0 ? 'Follow up after screening.' : null,
    }
  })

  await prisma.application.createMany({ data: applications })

  await prisma.applicationStatusHistory.createMany({
    data: applications.map((app, index) => ({
      id: `${BULK_ID_PREFIX}history-${slugPart(index)}`,
      userId,
      applicationId: app.id,
      fromStageId: null,
      toStageId: app.stageId,
      note: 'Bulk seed application created',
      changedAt: app.appliedAt ?? new Date(),
    })),
  })

  await prisma.applicationActivity.createMany({
    data: applications.map((app, index) => ({
      id: `${BULK_ID_PREFIX}activity-${slugPart(index)}`,
      userId,
      applicationId: app.id,
      type: 'APPLICATION_CREATED' as const,
      title: 'Application created',
      description: 'Bulk seeded demo application',
      metadata: { source: 'seed-bulk' },
      occurredAt: app.appliedAt ?? new Date(),
    })),
  })

  console.info(
    `  Bulk seed: ${companies.length} companies (Unsplash logos), ${contacts.length} contacts, ${applications.length} applications`,
  )
}
