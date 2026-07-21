import { z } from 'zod'
import { emptyToUndefined, requiredSelectEnum, requiredUrlSchema } from '@/schemas/shared'

export const contactTypeValues = [
  'RECRUITER',
  'HR',
  'HIRING_MANAGER',
  'INTERVIEWER',
  'EMPLOYEE',
  'REFERRAL',
  'OTHER',
] as const

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Contact name is required').max(160),
  jobTitle: z.string().trim().min(2, 'Job title is required').max(160),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z.string().trim().min(5, 'Phone is required').max(60),
  linkedInUrl: requiredUrlSchema,
  contactType: requiredSelectEnum(contactTypeValues, 'Select a contact type'),
  companyId: z.string().trim().min(1, 'Select a company'),
  notes: z.preprocess(emptyToUndefined, z.string().max(5000).optional()),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>
export type ContactFormInput = z.input<typeof contactFormSchema>
