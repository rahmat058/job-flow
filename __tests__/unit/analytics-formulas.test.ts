/**
 * Pure funnel / rate helpers mirrored from dashboard metrics formulas (PRD §15).
 * Kept local so unit tests do not need Prisma.
 */

function pct(n: number, total: number) {
  return total === 0 ? 0 : Math.round((n / total) * 100)
}

type StageSlug = string

function funnelFromSlugs(slugs: StageSlug[]) {
  const total = slugs.length
  const inSlugs = (set: string[]) => slugs.filter((s) => set.includes(s)).length

  const responses = inSlugs([
    'screening',
    'assessment',
    'interview',
    'final-interview',
    'offer',
    'accepted',
    'rejected',
  ])
  const screenings = inSlugs([
    'screening',
    'assessment',
    'interview',
    'final-interview',
    'offer',
    'accepted',
  ])
  const interviews = inSlugs(['interview', 'final-interview', 'offer', 'accepted'])
  const offers = inSlugs(['offer', 'accepted'])

  return [
    { key: 'applications', count: total, rate: 100 },
    { key: 'responses', count: responses, rate: pct(responses, total) },
    { key: 'screenings', count: screenings, rate: pct(screenings, total) },
    { key: 'interviews', count: interviews, rate: pct(interviews, total) },
    { key: 'offers', count: offers, rate: pct(offers, total) },
  ]
}

describe('analytics rate formulas', () => {
  it('computes conversion funnel rates from stage slugs', () => {
    const funnel = funnelFromSlugs([
      'applied',
      'applied',
      'screening',
      'interview',
      'offer',
      'rejected',
    ])
    expect(funnel.find((s) => s.key === 'applications')?.count).toBe(6)
    expect(funnel.find((s) => s.key === 'responses')?.count).toBe(4)
    expect(funnel.find((s) => s.key === 'interviews')?.count).toBe(2)
    expect(funnel.find((s) => s.key === 'offers')?.count).toBe(1)
    expect(funnel.find((s) => s.key === 'offers')?.rate).toBe(17)
  })

  it('returns zero rates for empty dataset', () => {
    const funnel = funnelFromSlugs([])
    expect(funnel.every((s) => s.count === 0 || s.key === 'applications')).toBe(true)
    expect(funnel.find((s) => s.key === 'offers')?.rate).toBe(0)
  })
})
