import type { ApplicationSkillKind, SkillProficiency } from '@/app/generated/prisma/client'

export function proficiencyLabel(value: SkillProficiency | string) {
  switch (value) {
    case 'BEGINNER':
      return 'Beginner'
    case 'INTERMEDIATE':
      return 'Intermediate'
    case 'ADVANCED':
      return 'Advanced'
    case 'EXPERT':
      return 'Expert'
    default:
      return value
  }
}

export function skillKindLabel(value: ApplicationSkillKind | string) {
  switch (value) {
    case 'REQUIRED':
      return 'Required'
    case 'PREFERRED':
      return 'Preferred'
    case 'MANUAL':
      return 'Manual'
    default:
      return value
  }
}
