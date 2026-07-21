import { z } from 'zod'
import { DATE_FORMATS, TIME_FORMATS } from '@/lib/datetime/formats'
import {
  currencyCodeSchema,
  emptyToUndefined,
  optionalNonNegativeIntegerString,
  optionalSelectEnum,
  optionalUrlSchema,
  refineSalaryRange,
} from '@/schemas/shared'

export const remotePreferenceValues = ['REMOTE', 'HYBRID', 'ONSITE', 'FLEXIBLE'] as const

const profileFieldsSchema = z
  .object({
    name: z.string().trim().min(2, 'Name is required').max(120),
    professionalTitle: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
    currentLocation: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
    bio: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
    linkedInUrl: optionalUrlSchema,
    portfolioUrl: optionalUrlSchema,
    githubUrl: optionalUrlSchema,
    yearsOfExperience: optionalNonNegativeIntegerString,
    expectedSalaryMin: optionalNonNegativeIntegerString,
    expectedSalaryMax: optionalNonNegativeIntegerString,
    expectedSalaryCurrency: currencyCodeSchema,
    image: z.preprocess(emptyToUndefined, z.string().url('Enter a valid image URL').max(2000).optional()),
    preferredLocations: z.preprocess(emptyToUndefined, z.string().max(500).optional()),
    remotePreference: optionalSelectEnum(remotePreferenceValues),
    primaryTechnologies: z.preprocess(emptyToUndefined, z.string().max(500).optional()),
    targetRoles: z.preprocess(emptyToUndefined, z.string().max(500).optional()),
    preferredEmploymentType: optionalSelectEnum([
      'FULL_TIME',
      'PART_TIME',
      'CONTRACT',
      'INTERNSHIP',
      'FREELANCE',
    ] as const),
  })
  .superRefine((data, ctx) =>
    refineSalaryRange(
      { salaryMin: data.expectedSalaryMin, salaryMax: data.expectedSalaryMax },
      ctx,
      'expectedSalaryMax',
    ),
  )

/** Server payload — persisted profile fields only. */
export const profileSettingsSchema = profileFieldsSchema

export type ProfileSettingsValues = z.infer<typeof profileSettingsSchema>

/** Flat string shape used by RHF defaults and read-only profile details. */
export type ProfileSettingsFormFields = {
  name: string
  email: string
  image: string
  professionalTitle: string
  currentLocation: string
  preferredLocations: string
  remotePreference: string
  primaryTechnologies: string
  targetRoles: string
  preferredEmploymentType: string
  bio: string
  linkedInUrl: string
  portfolioUrl: string
  githubUrl: string
  yearsOfExperience: string
  expectedSalaryMin: string
  expectedSalaryMax: string
  expectedSalaryCurrency: string
}

/** Client form — includes read-only email for display. */
export const profileSettingsFormSchema = profileFieldsSchema.extend({
  email: z.string().trim().email('Enter a valid email address'),
})

export type ProfileSettingsFormValues = z.infer<typeof profileSettingsFormSchema>

/** Application workspace display preferences. */
export const applicationSettingsSchema = z.object({
  timezone: z.string().trim().min(1, 'Timezone is required').max(100),
  dateFormat: z.enum(DATE_FORMATS, { message: 'Choose a date format' }),
  timeFormat: z.enum(TIME_FORMATS, { message: 'Choose a time format' }),
})

export type ApplicationSettingsFormValues = z.infer<typeof applicationSettingsSchema>

/** Confirm account deletion by typing DELETE. */
export const deleteAccountSchema = z.object({
  confirmation: z
    .string()
    .trim()
    .refine((v) => v === 'DELETE', 'Type DELETE to confirm.'),
})

export type DeleteAccountFormValues = z.infer<typeof deleteAccountSchema>

/** @deprecated Use profileSettingsSchema — kept for any lingering imports. */
export const settingsFormSchema = profileSettingsSchema
