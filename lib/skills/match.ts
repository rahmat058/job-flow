export type SkillRef = {
  skillId: string
  name: string
  kind?: string
}

export type SkillMatchResult = {
  matched: SkillRef[]
  missing: SkillRef[]
  matchedCount: number
  missingCount: number
  matchPercent: number
}

/** Compare job skills vs the user's profile skills (by skillId). */
export function computeSkillMatch(jobSkills: SkillRef[], userSkillIds: Iterable<string>): SkillMatchResult {
  const owned = new Set(userSkillIds)
  const matched: SkillRef[] = []
  const missing: SkillRef[] = []

  for (const skill of jobSkills) {
    if (owned.has(skill.skillId)) matched.push(skill)
    else missing.push(skill)
  }

  const total = jobSkills.length
  const matchedCount = matched.length
  const missingCount = missing.length
  const matchPercent = total === 0 ? 0 : Math.round((matchedCount / total) * 100)

  return { matched, missing, matchedCount, missingCount, matchPercent }
}
