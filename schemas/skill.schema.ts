import { z } from 'zod'
import { emptyToUndefined, requiredSelectEnum } from '@/schemas/shared'

export const skillProficiencyValues = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] as const
export const applicationSkillKindValues = ['REQUIRED', 'PREFERRED', 'MANUAL'] as const

export const userSkillFormSchema = z.object({
  skillName: z.string().trim().min(1, 'Skill name is required').max(80),
  proficiency: requiredSelectEnum(skillProficiencyValues, 'Select proficiency'),
  yearsUsed: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d+$/, 'Enter a whole number')
      .refine((v) => Number(v) <= 50, 'Years must be 50 or less')
      .optional(),
  ),
})

export type UserSkillFormValues = z.infer<typeof userSkillFormSchema>
export type UserSkillFormInput = z.input<typeof userSkillFormSchema>

export const updateUserSkillSchema = z.object({
  proficiency: requiredSelectEnum(skillProficiencyValues, 'Select proficiency'),
  yearsUsed: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d+$/, 'Enter a whole number')
      .refine((v) => Number(v) <= 50, 'Years must be 50 or less')
      .optional(),
  ),
})

export type UpdateUserSkillValues = z.infer<typeof updateUserSkillSchema>

export const applicationSkillFormSchema = z.object({
  skillName: z.string().trim().min(1, 'Skill name is required').max(80),
  kind: requiredSelectEnum(applicationSkillKindValues, 'Select skill kind'),
})

export type ApplicationSkillFormValues = z.infer<typeof applicationSkillFormSchema>
export type ApplicationSkillFormInput = z.input<typeof applicationSkillFormSchema>
