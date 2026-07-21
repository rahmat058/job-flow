/**
 * @jest-environment node
 */

jest.mock('@/lib/api/require-api-user', () => ({
  requireApiUser: jest.fn(),
}))

jest.mock('@/lib/services/applications.service', () => ({
  listApplications: jest.fn(),
  createApplication: jest.fn(),
  getPipelineBoard: jest.fn(),
}))

jest.mock('@/lib/services/companies.service', () => ({
  listCompanies: jest.fn(),
  createCompany: jest.fn(),
}))

jest.mock('@/lib/services/tasks.service', () => ({
  listTasks: jest.fn(),
  createTask: jest.fn(),
}))

jest.mock('@/lib/services/interviews.service', () => ({
  listInterviews: jest.fn(),
  createInterview: jest.fn(),
}))

jest.mock('@/lib/services/dashboard.service', () => ({
  getDashboardSnapshot: jest.fn(),
}))

jest.mock('@/lib/services/settings.service', () => ({
  getSettings: jest.fn(),
  updateApplicationSettings: jest.fn(),
  updateProfileSettings: jest.fn(),
}))

jest.mock('@/lib/services/search.service', () => ({
  globalSearch: jest.fn(),
}))

jest.mock('@/lib/services/export.service', () => ({
  exportApplicationsCsv: jest.fn(),
  exportApplicationsJson: jest.fn(),
  exportCompaniesCsv: jest.fn(),
  exportCompaniesJson: jest.fn(),
  exportContactsCsv: jest.fn(),
  exportContactsJson: jest.fn(),
  exportInterviewsCsv: jest.fn(),
  exportInterviewsJson: jest.fn(),
}))

import { requireApiUser } from '@/lib/api/require-api-user'
import { listApplications, createApplication, getPipelineBoard } from '@/lib/services/applications.service'
import { listCompanies } from '@/lib/services/companies.service'
import { listTasks } from '@/lib/services/tasks.service'
import { listInterviews } from '@/lib/services/interviews.service'
import { getDashboardSnapshot } from '@/lib/services/dashboard.service'
import { getSettings } from '@/lib/services/settings.service'
import { globalSearch } from '@/lib/services/search.service'
import { exportApplicationsJson } from '@/lib/services/export.service'
import { GET as getApplications, POST as postApplications } from '@/app/api/applications/route'
import { GET as getCompanies } from '@/app/api/companies/route'
import { GET as getTasks } from '@/app/api/tasks/route'
import { GET as getInterviews } from '@/app/api/interviews/route'
import { GET as getPipeline } from '@/app/api/pipeline/route'
import { GET as getDashboard } from '@/app/api/dashboard/route'
import { GET as getSettingsRoute } from '@/app/api/settings/route'
import { GET as getSearch } from '@/app/api/search/route'
import { GET as getExportApplications } from '@/app/api/export/applications/route'
import { DEMO_EMAIL, SEED_IDS } from '@/prisma/seed/constants'

const mockUser = { id: 'user-demo', email: DEMO_EMAIL, name: 'Demo Seeker' }

function jsonFrom(response: Response) {
  return response.json() as Promise<Record<string, unknown>>
}

describe('API routes (auth + happy paths)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('GET /api/applications returns 401 when unsigned', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({
      user: null,
      error: Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 }),
    })

    const res = await getApplications(new Request('http://localhost/api/applications'))
    expect(res.status).toBe(401)
  })

  it('GET /api/applications returns seeded-shaped list', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(listApplications as jest.Mock).mockResolvedValue({
      rows: [
        {
          id: SEED_IDS.application,
          jobTitle: 'Senior Full-Stack Engineer',
          company: { name: 'Acme Labs' },
        },
      ],
      total: 1,
    })

    const res = await getApplications(new Request('http://localhost/api/applications?q=Full-Stack&page=1&pageSize=10'))
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect((body.data as { total: number }).total).toBe(1)
    expect(listApplications).toHaveBeenCalledWith(
      mockUser.id,
      expect.objectContaining({ q: 'Full-Stack', skip: 0, take: 10 }),
    )
  })

  it('POST /api/applications creates with service result', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(createApplication as jest.Mock).mockResolvedValue({
      ok: true,
      data: { id: 'new-app' },
      message: 'Created',
    })

    const res = await postApplications(
      new Request('http://localhost/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle: 'Engineer' }),
      }),
    )
    expect(res.status).toBe(201)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect((body.data as { id: string }).id).toBe('new-app')
  })

  it('GET /api/companies lists companies', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(listCompanies as jest.Mock).mockResolvedValue({
      rows: [{ id: SEED_IDS.company, name: 'Acme Labs' }],
      total: 1,
    })

    const res = await getCompanies(new Request('http://localhost/api/companies?q=Acme'))
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
  })

  it('GET /api/tasks lists tasks with seed ids', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(listTasks as jest.Mock).mockResolvedValue({
      rows: [
        { id: SEED_IDS.task, title: 'Send follow-up email' },
        { id: SEED_IDS.taskOverdue, title: 'Update resume PDF' },
      ],
      total: 2,
    })

    const res = await getTasks(new Request('http://localhost/api/tasks?status=OPEN'))
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect(listTasks).toHaveBeenCalledWith(mockUser.id, {
      q: undefined,
      status: 'OPEN',
    })
  })

  it('GET /api/interviews lists interviews', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(listInterviews as jest.Mock).mockResolvedValue([{ id: SEED_IDS.interview, title: 'Technical interview' }])

    const res = await getInterviews()
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect(listInterviews).toHaveBeenCalledWith(mockUser.id)
  })

  it('GET /api/pipeline returns board columns', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(getPipelineBoard as jest.Mock).mockResolvedValue([
      {
        id: 'stage-applied',
        slug: 'applied',
        name: 'Applied',
        cards: [{ id: SEED_IDS.application, jobTitle: 'Senior Full-Stack Engineer' }],
      },
    ])

    const res = await getPipeline()
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect(getPipelineBoard).toHaveBeenCalledWith(mockUser.id)
  })

  it('GET /api/dashboard returns snapshot', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(getDashboardSnapshot as jest.Mock).mockResolvedValue({
      kpis: { totalApplications: 201, interviewsUpcoming: 1 },
      rates: { responseRate: 40, interviewRate: 20, offerRate: 5 },
    })

    const res = await getDashboard()
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect((body.data as { kpis: { totalApplications: number } }).kpis.totalApplications).toBe(201)
  })

  it('GET /api/settings returns profile prefs', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(getSettings as jest.Mock).mockResolvedValue({
      name: 'Demo Seeker',
      email: DEMO_EMAIL,
      timezone: 'America/New_York',
      dateFormat: 'MMM_D_YYYY',
      timeFormat: 'H12',
      profile: { headline: 'Full-stack engineer' },
    })

    const res = await getSettingsRoute()
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect((body.data as { email: string }).email).toBe(DEMO_EMAIL)
  })

  it('GET /api/search returns hits', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(globalSearch as jest.Mock).mockResolvedValue([
      {
        id: SEED_IDS.application,
        type: 'application',
        title: 'Senior Full-Stack Engineer',
        href: `/applications/${SEED_IDS.application}`,
      },
    ])

    const res = await getSearch(new Request('http://localhost/api/search?q=frontend'))
    expect(res.status).toBe(200)
    const body = await jsonFrom(res)
    expect(body.ok).toBe(true)
    expect(globalSearch).toHaveBeenCalledWith(mockUser.id, 'frontend')
  })

  it('GET /api/export/applications?format=json downloads JSON', async () => {
    ;(requireApiUser as jest.Mock).mockResolvedValue({ user: mockUser, error: null })
    ;(exportApplicationsJson as jest.Mock).mockResolvedValue([
      { jobTitle: 'Senior Full-Stack Engineer', company: 'Acme Labs' },
    ])

    const res = await getExportApplications(new Request('http://localhost/api/export/applications?format=json'))
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('application/json')
    const payload = await res.json()
    expect(payload[0].jobTitle).toBe('Senior Full-Stack Engineer')
  })
})
