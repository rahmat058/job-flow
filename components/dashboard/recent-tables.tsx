import Link from 'next/link'
import Image from 'next/image'
import { Eye, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { unsplash } from '@/lib/media/unsplash'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export type RecentApplicationRow = {
  id: string
  jobTitle: string
  companyName: string
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'onHold' | 'withdrawn'
  location: string
  remoteLabel: string
  imageIndex?: number
}

export type RecentCompanyRow = {
  id: string
  name: string
  industry: string
  applications: number
  headquarters: string
  imageIndex?: number
}

function CompanyAvatar({ name, imageIndex = 0 }: { name: string; imageIndex?: number }) {
  const src = unsplash.companyMarks[imageIndex % unsplash.companyMarks.length]
  return (
    <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-neutral-200">
      <Image src={src} alt="" fill className="object-cover" sizes="36px" />
      <span className="sr-only">{name}</span>
    </span>
  )
}

function ActionWells({ viewHref, editHref }: { viewHref: string; editHref: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <ButtonLink
        href={viewHref}
        variant="tertiary"
        size="icon"
        className="bg-primary-100 text-primary-700 hover:bg-primary-200 rounded-lg"
        aria-label="View">
        <Eye className="size-3.5" />
      </ButtonLink>
      <ButtonLink
        href={editHref}
        variant="tertiary"
        size="icon"
        className="bg-tan-100 hover:bg-tan-400 rounded-lg text-neutral-700"
        aria-label="Edit">
        <Pencil className="size-3.5" />
      </ButtonLink>
    </div>
  )
}

export function RecentApplicationsTable({ rows }: { rows: RecentApplicationRow[] }) {
  return (
    <Card className="shadow-level-1 rounded-md">
      <CardHeader className="mb-3">
        <CardTitle className="text-h2">Recent applications</CardTitle>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Workplace</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="w-28">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-neutral-500">
                No applications yet. Create your first one to populate this list.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <CompanyAvatar name={row.companyName} imageIndex={row.imageIndex} />
                    <div>
                      <p className="font-semibold text-neutral-900">{row.jobTitle}</p>
                      <p className="text-small text-neutral-500">{row.companyName}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge status={row.status} />
                </TableCell>
                <TableCell>
                  <span className="bg-primary-100 text-xsmall text-primary-700 inline-flex rounded-full px-2.5 py-0.5 font-semibold">
                    {row.remoteLabel}
                  </span>
                </TableCell>
                <TableCell className="text-neutral-600">{row.location}</TableCell>
                <TableCell>
                  <ActionWells viewHref={`/applications/${row.id}`} editHref={`/applications/${row.id}/edit`} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div className="mt-3 flex justify-end">
        <Link href="/applications" className="text-body text-primary-700 font-semibold hover:underline">
          View All
        </Link>
      </div>
    </Card>
  )
}

export function RecentCompaniesTable({ rows }: { rows: RecentCompanyRow[] }) {
  return (
    <Card className="shadow-level-1 rounded-md">
      <CardHeader className="mb-3">
        <CardTitle className="text-h2">Recent companies</CardTitle>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Industry</TableHead>
            <TableHead>Apps</TableHead>
            <TableHead>HQ</TableHead>
            <TableHead className="w-28">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-neutral-500">
                No companies yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <CompanyAvatar name={row.name} imageIndex={row.imageIndex} />
                    <p className="font-semibold text-neutral-900">{row.name}</p>
                  </div>
                </TableCell>
                <TableCell>
                  {row.industry ? (
                    <Badge status="industry">{row.industry}</Badge>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="font-semibold text-neutral-800">{row.applications}</TableCell>
                <TableCell className="text-neutral-600">{row.headquarters || '—'}</TableCell>
                <TableCell>
                  <ActionWells viewHref={`/companies/${row.id}`} editHref={`/companies/${row.id}/edit`} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div className="mt-3 flex justify-end">
        <Link href="/companies" className="text-body text-primary-700 font-semibold hover:underline">
          View All
        </Link>
      </div>
    </Card>
  )
}
