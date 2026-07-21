'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { ApplicationSettingsForm } from '@/components/settings/application-settings-form'
import { Button } from '@/components/ui/button'
import { DetailPageActions } from '@/components/ui/detail-page-actions'
import { dateFormatLabel, timeFormatLabel } from '@/lib/datetime/formats'
import type { ApplicationSettingsFormValues } from '@/hooks/use-application-settings-form'

function ApplicationSettingsDetails({ values }: { values: ApplicationSettingsFormValues }) {
  return (
    <dl className="grid gap-4 text-body sm:grid-cols-2">
      <div className="sm:col-span-2">
        <dt className="text-xsmall font-semibold uppercase text-neutral-500">Timezone</dt>
        <dd className="font-semibold text-neutral-900">{values.timezone}</dd>
      </div>
      <div>
        <dt className="text-xsmall font-semibold uppercase text-neutral-500">Date format</dt>
        <dd>{dateFormatLabel(values.dateFormat)}</dd>
      </div>
      <div>
        <dt className="text-xsmall font-semibold uppercase text-neutral-500">Time format</dt>
        <dd>{timeFormatLabel(values.timeFormat)}</dd>
      </div>
    </dl>
  )
}

export function ApplicationSettingsPanel({
  defaults,
}: {
  defaults: ApplicationSettingsFormValues
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <ApplicationSettingsForm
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
      <ApplicationSettingsDetails values={defaults} />
      <DetailPageActions>
        <Button type="button" variant="edit" size="md" onClick={() => setEditing(true)}>
          <Pencil className="size-4" aria-hidden />
          Edit settings
        </Button>
      </DetailPageActions>
    </div>
  )
}
