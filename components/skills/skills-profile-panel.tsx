'use client'

import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import {
  removeUserSkillAction,
  updateUserSkillAction,
} from '@/actions/skill.actions'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useActionToast } from '@/hooks/use-action-toast'
import { useUserSkillForm } from '@/hooks/use-user-skill-form'
import { proficiencyLabel } from '@/lib/skills/labels'

type UserSkillRow = {
  id: string
  proficiency: string
  yearsUsed: number | null
  skill: { id: string; name: string; category: string | null }
}

export function SkillsProfilePanel({
  skills,
  catalogNames,
}: {
  skills: UserSkillRow[]
  catalogNames: string[]
}) {
  const router = useRouter()
  const { pending, runAsync } = useActionToast()
  const { register, errors, isSubmitting, onSubmit, proficiencyValues } = useUserSkillForm()

  function onRemove(id: string) {
    void runAsync(() => removeUserSkillAction(id), {
      successMessage: 'Skill removed.',
      onSuccess: () => router.refresh(),
    })
  }

  function onUpdate(id: string, nextProficiency: string, nextYears: string) {
    void runAsync(
      () =>
        updateUserSkillAction(id, {
          proficiency: nextProficiency,
          yearsUsed: nextYears,
        }),
      {
        successMessage: 'Skill updated.',
        onSuccess: () => router.refresh(),
      },
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="shadow-level-1">
        <CardHeader>
          <CardTitle>Your skills</CardTitle>
        </CardHeader>
        {skills.length === 0 ? (
          <p className="text-body text-neutral-500">
            Add skills you bring to roles — they power match scores on applications.
          </p>
        ) : (
          <ul className="space-y-3">
            {skills.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center gap-2 rounded-md border border-neutral-200 bg-neutral-50/80 p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-neutral-900">{row.skill.name}</p>
                  {row.skill.category ? (
                    <p className="text-xsmall text-neutral-500">{row.skill.category}</p>
                  ) : null}
                </div>
                <Select
                  className="w-36"
                  value={row.proficiency}
                  disabled={pending}
                  onChange={(e) =>
                    onUpdate(row.id, e.target.value, row.yearsUsed?.toString() ?? '')
                  }
                  aria-label={`Proficiency for ${row.skill.name}`}>
                  {proficiencyValues.map((p) => (
                    <option key={p} value={p}>
                      {proficiencyLabel(p)}
                    </option>
                  ))}
                </Select>
                <Input
                  className="w-20"
                  type="number"
                  min={0}
                  max={50}
                  disabled={pending}
                  defaultValue={row.yearsUsed ?? ''}
                  placeholder="Yrs"
                  aria-label={`Years used for ${row.skill.name}`}
                  onBlur={(e) => onUpdate(row.id, row.proficiency, e.target.value)}
                />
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
        )}
      </Card>

      <Card className="shadow-level-1">
        <CardHeader>
          <CardTitle>Add a skill</CardTitle>
        </CardHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <FormField label="Skill" required error={errors.skillName?.message}>
            <Input
              list="skill-catalog"
              {...register('skillName')}
              placeholder="e.g. TypeScript"
            />
            <datalist id="skill-catalog">
              {catalogNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </FormField>
          <FormField label="Proficiency" required error={errors.proficiency?.message}>
            <Select {...register('proficiency')} error={!!errors.proficiency}>
              {proficiencyValues.map((p) => (
                <option key={p} value={p}>
                  {proficiencyLabel(p)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Years used" error={errors.yearsUsed?.message}>
            <Input
              type="number"
              min={0}
              max={50}
              {...register('yearsUsed')}
              placeholder="Optional"
              error={!!errors.yearsUsed}
            />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Add skill'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
