'use client'

import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { removeApplicationSkillAction } from '@/actions/skill.actions'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useActionToast } from '@/hooks/use-action-toast'
import { useApplicationSkillForm } from '@/hooks/use-application-skill-form'
import { skillKindLabel } from '@/lib/skills/labels'
import { cn } from '@/lib/utils/cn'

type JobSkillRow = {
  id: string
  kind: string
  skill: { id: string; name: string }
}

type MatchSummary = {
  matchedCount: number
  missingCount: number
  matchPercent: number
  matched: { skillId: string; name: string; kind?: string }[]
  missing: { skillId: string; name: string; kind?: string }[]
}

export function ApplicationSkillsPanel({
  applicationId,
  jobSkills,
  match,
  catalogNames,
}: {
  applicationId: string
  jobSkills: JobSkillRow[]
  match: MatchSummary
  catalogNames: string[]
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const { register, errors, isSubmitting, onSubmit, kindValues } =
    useApplicationSkillForm(applicationId)

  function onRemove(id: string) {
    void runAsync(() => removeApplicationSkillAction(applicationId, id), {
      successMessage: 'Job skill removed.',
      onSuccess: () => router.refresh(),
    })
  }

  return (
    <Card className="shadow-level-1">
      <CardHeader>
        <CardTitle>Skills match</CardTitle>
      </CardHeader>

      {jobSkills.length === 0 ? (
        <p className="text-body mb-4 text-neutral-500">
          Record required or preferred skills from the JD to see how you match.{' '}
          <ButtonLink href="/skills" variant="link" size="sm">
            Manage your profile skills
          </ButtonLink>
        </p>
      ) : (
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-h3 font-semibold text-neutral-900">
              {match.matchPercent}
              <span className="text-body font-medium text-neutral-500">% match</span>
            </p>
            <p className="text-small text-neutral-500">
              {match.matchedCount} matched · {match.missingCount} missing
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                match.matchPercent >= 70
                  ? 'bg-[#22C55E]'
                  : match.matchPercent >= 40
                    ? 'bg-primary-700'
                    : 'bg-coral-600',
              )}
              style={{ width: `${match.matchPercent}%` }}
            />
          </div>
          {match.matched.length > 0 ? (
            <div>
              <p className="text-xsmall font-semibold uppercase text-neutral-500">Matched</p>
              <p className="text-small mt-1 text-neutral-700">
                {match.matched.map((s) => s.name).join(', ')}
              </p>
            </div>
          ) : null}
          {match.missing.length > 0 ? (
            <div>
              <p className="text-xsmall font-semibold uppercase text-neutral-500">Missing</p>
              <p className="text-small mt-1 text-neutral-700">
                {match.missing.map((s) => s.name).join(', ')}
              </p>
            </div>
          ) : null}
        </div>
      )}

      {jobSkills.length > 0 ? (
        <ul className="mb-4 space-y-2 border-t border-neutral-200 pt-3">
          {jobSkills.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-2 text-body">
              <div>
                <span className="font-semibold text-neutral-900">{row.skill.name}</span>
                <span className="text-small ml-2 text-neutral-500">
                  {skillKindLabel(row.kind)}
                </span>
              </div>
              <Button
                type="button"
                variant="tertiary"
                size="icon"
                disabled={pending}
                aria-label={`Remove ${row.skill.name}`}
                className="text-neutral-400 hover:text-error"
                onClick={() => onRemove(row.id)}>
                <Trash2 className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-3 border-t border-neutral-200 pt-3">
        <FormField label="Job skill" required error={errors.skillName?.message}>
          <Input
            list={`app-skill-catalog-${applicationId}`}
            {...register('skillName')}
            placeholder="e.g. PostgreSQL"
          />
          <datalist id={`app-skill-catalog-${applicationId}`}>
            {catalogNames.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Kind" required error={errors.kind?.message}>
          <Select {...register('kind')} error={!!errors.kind}>
            {kindValues.map((k) => (
              <option key={k} value={k}>
                {skillKindLabel(k)}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Add skill'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
