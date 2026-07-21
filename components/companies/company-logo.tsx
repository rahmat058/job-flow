'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Building2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

function LogoFallback({
  size,
  className,
}: {
  size: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const box = size === 'sm' ? 'size-7' : size === 'lg' ? 'size-12' : 'size-9'
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md bg-neutral-100 text-neutral-500 ring-1 ring-neutral-200',
        box,
        className,
      )}
      aria-hidden>
      <Building2 className={size === 'sm' ? 'size-3.5' : 'size-4'} />
    </span>
  )
}

export function CompanyLogo({
  name,
  logoUrl,
  size = 'md',
  className,
}: {
  name: string
  logoUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const pixels = size === 'sm' ? 28 : size === 'lg' ? 48 : 36
  const box = size === 'sm' ? 'size-7' : size === 'lg' ? 'size-12' : 'size-9'

  if (!logoUrl || failed) {
    return <LogoFallback size={size} className={className} />
  }

  return (
    <Image
      src={logoUrl}
      alt={`${name} logo`}
      width={pixels}
      height={pixels}
      className={cn('rounded-md object-cover ring-1 ring-neutral-200', box, className)}
      onError={() => setFailed(true)}
    />
  )
}
