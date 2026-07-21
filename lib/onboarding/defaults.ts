/** Shared default pipeline stages & job sources — used by seed + register. */

export const DEFAULT_STAGES = [
  { name: 'Wishlist', slug: 'wishlist', sortOrder: 0, color: '#94A3B8', isDefault: true, isTerminal: false },
  { name: 'Preparing', slug: 'preparing', sortOrder: 1, color: '#64748B', isDefault: true, isTerminal: false },
  { name: 'Applied', slug: 'applied', sortOrder: 2, color: '#14856E', isDefault: true, isTerminal: false },
  { name: 'Screening', slug: 'screening', sortOrder: 3, color: '#0D9488', isDefault: true, isTerminal: false },
  { name: 'Assessment', slug: 'assessment', sortOrder: 4, color: '#0891B2', isDefault: true, isTerminal: false },
  { name: 'Interview', slug: 'interview', sortOrder: 5, color: '#2563EB', isDefault: true, isTerminal: false },
  { name: 'Final Interview', slug: 'final-interview', sortOrder: 6, color: '#7C3AED', isDefault: true, isTerminal: false },
  { name: 'Offer', slug: 'offer', sortOrder: 7, color: '#16A34A', isDefault: true, isTerminal: false },
  { name: 'Accepted', slug: 'accepted', sortOrder: 8, color: '#15803D', isDefault: true, isTerminal: true },
  { name: 'Rejected', slug: 'rejected', sortOrder: 9, color: '#DC2626', isDefault: true, isTerminal: true },
  { name: 'Withdrawn', slug: 'withdrawn', sortOrder: 10, color: '#78716C', isDefault: true, isTerminal: true },
  { name: 'Ghosted', slug: 'ghosted', sortOrder: 11, color: '#A8A29E', isDefault: true, isTerminal: true },
] as const

export const DEFAULT_JOB_SOURCES = [
  { name: 'LinkedIn', slug: 'linkedin' },
  { name: 'Indeed', slug: 'indeed' },
  { name: 'Glassdoor', slug: 'glassdoor' },
  { name: 'Company Website', slug: 'company-website' },
  { name: 'Wellfound', slug: 'wellfound' },
  { name: 'Referral', slug: 'referral' },
  { name: 'Recruiter', slug: 'recruiter' },
  { name: 'Facebook', slug: 'facebook' },
  { name: 'Other', slug: 'other' },
] as const
