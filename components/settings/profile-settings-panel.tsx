'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DetailPageActions } from '@/components/ui/detail-page-actions'
import { ProfileSettingsForm } from '@/components/settings/profile-settings-form'
import type { ProfileSettingsFormValues } from '@/hooks/use-profile-settings-form'

function dash(value: string | null | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : '—'
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="text-primary-700 font-semibold hover:underline" target="_blank" rel="noreferrer">
      {label}
    </a>
  )
}

function SalarySummary({ min, max, currency }: { min: string; max: string; currency: string }) {
  if (!min && !max && !currency) return '—'
  const range = [min, max].filter(Boolean).join(' – ')
  return [range || null, currency || null].filter(Boolean).join(' ') || '—'
}

function ProfileSettingsDetails({ values }: { values: ProfileSettingsFormValues }) {
  return (
    <dl className="text-body space-y-4">
      <div className="flex items-center gap-3">
        {values.image.trim() ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={values.image} alt="" className="size-14 rounded-full border border-neutral-200 object-cover" />
        ) : (
          <span className="bg-primary-100 text-primary-700 text-h3 inline-flex size-14 items-center justify-center rounded-full font-bold">
            {values.name.trim().slice(0, 1).toUpperCase() || '?'}
          </span>
        )}
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Avatar</dt>
          <dd className="text-small text-neutral-600">
            {values.image.trim() ? 'Custom image URL' : 'Initials fallback'}
          </dd>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Name</dt>
          <dd className="font-semibold text-neutral-900">{dash(values.name)}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Email</dt>
          <dd className="text-neutral-800">{values.email}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Professional title</dt>
          <dd>{dash(values.professionalTitle)}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Current location</dt>
          <dd>{dash(values.currentLocation)}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Preferred locations</dt>
          <dd>{dash(values.preferredLocations)}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Remote preference</dt>
          <dd>{dash(values.remotePreference.replaceAll('_', ' '))}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Preferred employment</dt>
          <dd>{dash(values.preferredEmploymentType.replaceAll('_', ' '))}</dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Years of experience</dt>
          <dd>{dash(values.yearsOfExperience)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Target roles</dt>
          <dd>{dash(values.targetRoles)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Primary technologies</dt>
          <dd>{dash(values.primaryTechnologies)}</dd>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">LinkedIn</dt>
          <dd>
            {values.linkedInUrl.trim() ? <ExternalLink href={values.linkedInUrl} label={values.linkedInUrl} /> : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Portfolio</dt>
          <dd>
            {values.portfolioUrl.trim() ? <ExternalLink href={values.portfolioUrl} label={values.portfolioUrl} /> : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xsmall font-semibold text-neutral-500 uppercase">GitHub</dt>
          <dd>{values.githubUrl.trim() ? <ExternalLink href={values.githubUrl} label={values.githubUrl} /> : '—'}</dd>
        </div>
      </div>

      <div>
        <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Expected salary</dt>
        <dd>
          <SalarySummary
            min={values.expectedSalaryMin}
            max={values.expectedSalaryMax}
            currency={values.expectedSalaryCurrency}
          />
        </dd>
      </div>

      <div>
        <dt className="text-xsmall font-semibold text-neutral-500 uppercase">Bio</dt>
        <dd className="whitespace-pre-wrap text-neutral-700">{dash(values.bio)}</dd>
      </div>
    </dl>
  )
}

export function ProfileSettingsPanel({ defaults }: { defaults: ProfileSettingsFormValues }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <ProfileSettingsForm
        defaults={defaults}
        onCancel={() => setEditing(false)}
        onSaved={() => {
          setEditing(false)
          router.refresh()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <ProfileSettingsDetails values={defaults} />
      <DetailPageActions>
        <Button type="button" variant="edit" size="md" onClick={() => setEditing(true)}>
          <Pencil className="size-4" aria-hidden />
          Edit profile
        </Button>
      </DetailPageActions>
    </div>
  )
}
