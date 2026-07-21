'use client'

import { Search } from 'lucide-react'
import { useApplicationsFilters } from '@/hooks/use-applications-filters'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

type Option = { id: string; name: string }

export function ApplicationsFilters({
  stages,
  companies,
  sources,
  resumes,
}: {
  stages: Option[]
  companies: Option[]
  sources: Option[]
  resumes: Option[]
}) {
  const { filters, pending, setField, submitAll, clearAll } = useApplicationsFilters()

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submitAll()
      }}
      className="bg-surface shadow-level-1 space-y-3 rounded-md border border-neutral-200 p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
        <label className="block min-w-0 space-y-1.5 sm:col-span-2 lg:col-span-1">
          <span className="text-small font-semibold text-neutral-700">Search</span>
          <Input
            value={filters.q}
            onChange={(event) => setField('q', event.target.value)}
            placeholder="Title or company…"
            leadingIcon={<Search className="size-4" />}
            aria-label="Search applications"
          />
        </label>
        <label className="block w-full space-y-1.5">
          <span className="text-small font-semibold text-neutral-700">Location</span>
          <Input
            value={filters.location}
            onChange={(event) => setField('location', event.target.value)}
            placeholder="City or region"
          />
        </label>
        <label className="block w-full space-y-1.5">
          <span className="text-small font-semibold text-neutral-700">Priority</span>
          <Select value={filters.priority} onChange={(event) => setField('priority', event.target.value)}>
            <option value="">All</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </Select>
        </label>
        <label className="block w-full space-y-1.5">
          <span className="text-small font-semibold text-neutral-700">Company</span>
          <Select value={filters.companyId} onChange={(event) => setField('companyId', event.target.value)}>
            <option value="">All</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <details className="group">
        <summary className="text-small text-primary-700 cursor-pointer font-semibold hover:underline">
          More filters
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Source</span>
            <Select value={filters.jobSourceId} onChange={(event) => setField('jobSourceId', event.target.value)}>
              <option value="">All</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Remote</span>
            <Select value={filters.remoteType} onChange={(event) => setField('remoteType', event.target.value)}>
              <option value="">All</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">On-site</option>
            </Select>
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Employment</span>
            <Select value={filters.employmentType} onChange={(event) => setField('employmentType', event.target.value)}>
              <option value="">All</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="FREELANCE">Freelance</option>
            </Select>
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Resume</span>
            <Select value={filters.resumeId} onChange={(event) => setField('resumeId', event.target.value)}>
              <option value="">All</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Stage</span>
            <Select value={filters.stageId} onChange={(event) => setField('stageId', event.target.value)}>
              <option value="">All</option>
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Applied from</span>
            <Input
              type="date"
              value={filters.appliedFrom}
              onChange={(event) => setField('appliedFrom', event.target.value)}
            />
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Applied to</span>
            <Input
              type="date"
              value={filters.appliedTo}
              onChange={(event) => setField('appliedTo', event.target.value)}
            />
          </label>
          <label className="block w-full space-y-1.5">
            <span className="text-small font-semibold text-neutral-700">Salary min ≥</span>
            <Input
              inputMode="numeric"
              value={filters.salaryMin}
              onChange={(event) => setField('salaryMin', event.target.value)}
              placeholder="e.g. 80000"
            />
          </label>
          <label className="block w-full space-y-1.5 sm:col-span-2">
            <span className="text-small font-semibold text-neutral-700">Skill contains</span>
            <Input
              value={filters.skill}
              onChange={(event) => setField('skill', event.target.value)}
              placeholder="e.g. TypeScript"
            />
          </label>
        </div>
      </details>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Filtering…' : 'Apply filters'}
        </Button>
        <Button type="button" variant="tertiary" disabled={pending} onClick={clearAll}>
          Clear
        </Button>
      </div>
    </form>
  )
}
