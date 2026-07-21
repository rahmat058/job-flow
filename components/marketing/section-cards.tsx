'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { stashApplicationDraft } from '@/lib/marketing/hero-track'
import { cn } from '@/lib/utils/cn'

export function MotionCardLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="h-full"
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
      <Link
        href={href}
        className={cn(
          'group flex h-full cursor-pointer flex-col overflow-hidden rounded-md border border-neutral-200 bg-surface shadow-level-1 transition-shadow duration-300 hover:shadow-level-3',
          className,
        )}>
        {children}
      </Link>
    </motion.div>
  )
}

export function CategoryCard({
  href,
  title,
  blurb,
  jobsLabel,
  image,
}: {
  href: string
  title: string
  blurb: string
  jobsLabel: string
  image: string
}) {
  return (
    <MotionCardLink href={href}>
      <div className="relative h-44 overflow-hidden sm:h-48">
        <Image
          src={image}
          alt=""
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-h3 font-bold text-neutral-900">{title}</h3>
        <p className="mt-2 flex-1 text-body text-neutral-600">{blurb}</p>
        <p className="mt-4 text-small font-semibold text-primary-700">{jobsLabel}</p>
      </div>
    </MotionCardLink>
  )
}

export function RoleCard({
  href,
  title,
  company,
  location,
  salary,
  type,
  image,
}: {
  href: string
  title: string
  company: string
  location: string
  salary: string
  type: string
  image: string
}) {
  const reduce = useReducedMotion()

  return (
    <motion.article
      className="flex h-full flex-col rounded-md border border-neutral-200 bg-background p-5 shadow-level-1 sm:p-6"
      whileHover={reduce ? undefined : { y: -6, boxShadow: '0px 12px 24px rgba(16, 24, 40, 0.08)' }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
      <div className="flex items-start gap-3">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-neutral-200 shadow-level-1">
          <Image src={image} alt="" fill className="object-cover" sizes="44px" />
        </span>
        <div className="min-w-0">
          <h3 className="text-h3 font-bold text-neutral-900">{title}</h3>
          <p className="mt-0.5 text-small text-neutral-500">
            {company} · {location}
          </p>
        </div>
      </div>
      <p className="mt-5 text-body-lg font-bold text-neutral-900">{salary}</p>
      <span className="mt-2.5 mb-6 inline-flex w-fit rounded-full bg-coral-100 px-2.5 py-1 text-xsmall font-semibold text-coral-600">
        {type}
      </span>
      <Link
        href={href}
        onClick={() => stashApplicationDraft({ jobTitle: title, location })}
        className="mt-auto inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-primary-700 px-4 text-body font-semibold text-white transition-colors hover:bg-[#117560]">
        Track this role
      </Link>
    </motion.article>
  )
}

export function GuideCard({
  href,
  title,
  date,
  image,
}: {
  href: string
  title: string
  date: string
  image: string
}) {
  return (
    <MotionCardLink href={href}>
      <div className="relative h-48 overflow-hidden">
        <Image
          src={image}
          alt=""
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xsmall font-semibold tracking-[0.12em] text-neutral-500 uppercase">
          {date}
        </p>
        <h3 className="mt-2 text-h3 font-bold text-neutral-900 transition-colors group-hover:text-primary-700">
          {title}
        </h3>
        <span className="mt-4 inline-flex items-center gap-1 text-body font-semibold text-primary-700">
          Read more
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </MotionCardLink>
  )
}
