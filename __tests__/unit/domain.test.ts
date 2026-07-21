import { computeSkillMatch } from '@/lib/skills/match'
import { activityTypeForStageSlug } from '@/lib/activity/stage-activity'
import { filtersToSearchParams } from '@/lib/saved-views/filters'
import { markdownToHtml } from '@/lib/markdown/to-html'
import { ok, fail } from '@/lib/services/result'

describe('computeSkillMatch', () => {
  it('returns 100% when all job skills are owned', () => {
    const result = computeSkillMatch(
      [
        { skillId: '1', name: 'TypeScript', kind: 'REQUIRED' },
        { skillId: '2', name: 'React', kind: 'PREFERRED' },
      ],
      ['1', '2', '3'],
    )
    expect(result.matchedCount).toBe(2)
    expect(result.missingCount).toBe(0)
    expect(result.matchPercent).toBe(100)
  })

  it('returns missing skills and partial percent', () => {
    const result = computeSkillMatch(
      [
        { skillId: '1', name: 'TypeScript' },
        { skillId: '2', name: 'Go' },
      ],
      ['1'],
    )
    expect(result.matched.map((s) => s.name)).toEqual(['TypeScript'])
    expect(result.missing.map((s) => s.name)).toEqual(['Go'])
    expect(result.matchPercent).toBe(50)
  })

  it('returns 0% for empty job skills', () => {
    expect(computeSkillMatch([], ['1']).matchPercent).toBe(0)
  })
})

describe('activityTypeForStageSlug', () => {
  it('maps offer/accepted to OFFER_RECEIVED', () => {
    expect(activityTypeForStageSlug('offer')).toBe('OFFER_RECEIVED')
    expect(activityTypeForStageSlug('accepted')).toBe('OFFER_RECEIVED')
  })

  it('maps rejected to REJECTION_RECEIVED', () => {
    expect(activityTypeForStageSlug('rejected')).toBe('REJECTION_RECEIVED')
  })

  it('maps assessment to ASSESSMENT_RECEIVED', () => {
    expect(activityTypeForStageSlug('assessment')).toBe('ASSESSMENT_RECEIVED')
  })

  it('returns null for generic stages', () => {
    expect(activityTypeForStageSlug('applied')).toBeNull()
    expect(activityTypeForStageSlug('interview')).toBeNull()
  })
})

describe('filtersToSearchParams', () => {
  it('builds applications URL from filters', () => {
    expect(
      filtersToSearchParams({
        q: 'frontend',
        priority: 'HIGH',
        remoteType: 'REMOTE',
      }),
    ).toBe('/applications?q=frontend&priority=HIGH&remoteType=REMOTE')
  })

  it('returns /applications for empty/invalid filters', () => {
    expect(filtersToSearchParams({})).toBe('/applications')
    expect(filtersToSearchParams(null)).toBe('/applications')
  })
})

describe('markdownToHtml', () => {
  it('renders bold, lists, and links safely', () => {
    const html = markdownToHtml('Hello **world**\n\n- item\n\n[JobFlow](https://example.com)')
    expect(html).toContain('<strong>world</strong>')
    expect(html).toContain('<ul')
    expect(html).toContain('href="https://example.com"')
    expect(html).not.toContain('<script')
  })

  it('escapes raw HTML', () => {
    const html = markdownToHtml('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })
})

describe('ServiceResult helpers', () => {
  it('ok wraps data and optional message', () => {
    expect(ok({ id: '1' })).toEqual({ ok: true, data: { id: '1' } })
    expect(ok({ id: '1' }, 'Saved')).toEqual({
      ok: true,
      data: { id: '1' },
      message: 'Saved',
    })
  })

  it('fail wraps error and status', () => {
    expect(fail('Nope', 404)).toEqual({ ok: false, error: 'Nope', status: 404 })
  })
})
