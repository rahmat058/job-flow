import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Kanban,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
} from 'lucide-react'
import { HeroSearch } from '@/components/marketing/hero-search'
import { Float, Reveal } from '@/components/marketing/reveal'
import { CategoryCard, GuideCard, RoleCard } from '@/components/marketing/section-cards'
import { auth } from '@/lib/auth'
import { trackRoleHref } from '@/lib/marketing/hero-track'
import { unsplash } from '@/lib/media/unsplash'

export const metadata: Metadata = {
  title: 'JobFlow — Intelligent job tracking',
  description:
    'An intelligent workspace for managing and analyzing your job search — applications, pipeline, companies, interviews, tasks, and analytics in one place.',
}

const QUICK_ROLES = ['Design', 'Dev', 'Marketing', 'Business', 'Customer', 'Support'] as const

const CATEGORIES = Object.values(unsplash.categories)

const COMPANIES = [
  { name: 'Acme Labs', location: 'Berlin · Remote', jobs: 12, image: unsplash.companyMarks[0] },
  { name: 'Northwind', location: 'Amsterdam', jobs: 8, image: unsplash.companyMarks[1] },
  { name: 'Brightline', location: 'Remote', jobs: 15, image: unsplash.companyMarks[2] },
  { name: 'Cascade', location: 'London', jobs: 6, image: unsplash.companyMarks[3] },
  { name: 'Orbit HQ', location: 'Toronto', jobs: 9, image: unsplash.companyMarks[4] },
  { name: 'Lattice', location: 'Hybrid EU', jobs: 11, image: unsplash.companyMarks[5] },
] as const

const SAMPLE_JOBS = [
  {
    title: 'Senior Full-Stack Engineer',
    company: 'Acme Labs',
    location: 'Remote',
    salary: '$80k–$110k',
    type: 'Full Time',
    image: unsplash.companyMarks[0],
  },
  {
    title: 'Product Designer',
    company: 'Brightline',
    location: 'Berlin',
    salary: '€65k–€85k',
    type: 'Full Time',
    image: unsplash.companyMarks[2],
  },
  {
    title: 'Data Analyst',
    company: 'Cascade',
    location: 'Hybrid',
    salary: '£45k–£60k',
    type: 'Contract',
    image: unsplash.companyMarks[3],
  },
  {
    title: 'Frontend Engineer',
    company: 'Northwind',
    location: 'Amsterdam',
    salary: '€70k–€95k',
    type: 'Full Time',
    image: unsplash.companyMarks[1],
  },
  {
    title: 'Growth Marketer',
    company: 'Orbit HQ',
    location: 'Remote',
    salary: '$70k–$95k',
    type: 'Full Time',
    image: unsplash.companyMarks[4],
  },
  {
    title: 'Engineering Manager',
    company: 'Lattice',
    location: 'London',
    salary: '£90k–£120k',
    type: 'Full Time',
    image: unsplash.companyMarks[5],
  },
] as const

const WHY = [
  {
    icon: Clock3,
    title: 'Never miss a follow-up',
    body: 'Tasks, reminders, and interview dates stay tied to each application.',
  },
  {
    icon: FileText,
    title: 'One pipeline of truth',
    body: 'Stages, notes, and status history replace scattered spreadsheets.',
  },
  {
    icon: Star,
    title: 'Know what converts',
    body: 'Funnel and source analytics show which roles and boards actually work.',
  },
] as const

const STEPS = [
  {
    title: 'Create your private workspace',
    body: 'Register with email and password, verify once, and land on your dashboard.',
  },
  {
    title: 'Track applications & companies',
    body: 'Log roles, link employers and contacts, and move stages with history.',
  },
  {
    title: 'Measure and improve',
    body: 'Use interviews, tasks, and analytics to tighten your weekly job-search loop.',
  },
] as const

const TESTIMONIALS = [
  {
    quote: 'JobFlow replaced three spreadsheets. I finally see which sources get me interviews.',
    name: 'Maya Chen',
    role: 'Frontend engineer',
    image: unsplash.testimonials[0],
  },
  {
    quote: 'Pipeline + tasks means I stop ghosting recruiters by accident. The dashboard feels calm.',
    name: 'Jordan Hale',
    role: 'Career switcher',
    image: unsplash.testimonials[1],
  },
  {
    quote: 'Company and interview context in one place is the unlock. Tracking actually sticks.',
    name: 'Samira Ali',
    role: 'Product manager',
    image: unsplash.testimonials[2],
  },
] as const

const ARTICLES = [
  {
    title: 'Build a weekly application cadence that sticks',
    date: '14 Jul 2026',
    image: unsplash.news[0],
  },
  {
    title: 'How to read your response rate without spiraling',
    date: '08 Jul 2026',
    image: unsplash.news[1],
  },
  {
    title: 'Interview prep checklists tied to each company',
    date: '02 Jul 2026',
    image: unsplash.news[2],
  },
] as const

export default async function LandingPage() {
  const session = await auth()
  const signedIn = Boolean(session?.user?.id)

  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="bg-background relative border-b border-neutral-200">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--primary-100)_0%,transparent_55%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <Float delay={0.4}>
              <p className="bg-primary-100 text-xsmall text-primary-700 inline-flex rounded-full px-3 py-1 font-semibold tracking-wide uppercase">
                JobFlow · Intelligent job tracking
              </p>
            </Float>
            <h1 className="text-display mt-4 max-w-xl font-bold tracking-tight text-neutral-900 sm:text-[40px] sm:leading-[48px]">
              Track every application in one private workspace
            </h1>
            <p className="text-body-lg mt-4 max-w-lg text-neutral-600">
              Search the roles you already track — or add new ones from LinkedIn and company sites — then manage
              pipeline, interviews, and follow-ups in one place.
            </p>
            <HeroSearch signedIn={signedIn} />
            <div className="mt-6 flex flex-wrap gap-2">
              {QUICK_ROLES.map((role) => (
                <span
                  key={role}
                  className="bg-surface text-small shadow-level-1 rounded-full border border-neutral-200 px-3 py-1 font-medium text-neutral-600">
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <Float className="absolute -top-3 -left-3 z-10">
              <div className="bg-surface shadow-level-3 rounded-md border border-neutral-200 px-3 py-2">
                <p className="text-xsmall font-semibold text-neutral-500 uppercase">This week</p>
                <p className="text-h3 text-coral-600 font-bold">12 applications</p>
              </div>
            </Float>
            <Float delay={0.4} className="absolute right-2 -bottom-4 z-10">
              <div className="bg-surface shadow-level-3 rounded-md border border-neutral-200 px-3 py-2">
                <p className="text-xsmall font-semibold text-neutral-500 uppercase">Interviews</p>
                <p className="text-h3 text-primary-700 font-bold">3 upcoming</p>
              </div>
            </Float>
            <div className="shadow-level-4 relative aspect-4/5 overflow-hidden rounded-3xl border border-neutral-200">
              <Image
                src={unsplash.heroSeeking}
                alt="Professional man preparing for a job search"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1024px) 90vw, 420px"
              />
              <div className="from-primary-700/40 absolute inset-0 bg-linear-to-t to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Explore by category */}
      <section id="categories" className="bg-background scroll-mt-24 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <h2 className="text-h1 font-bold text-neutral-900">Organize by focus area</h2>
            <p className="text-body-lg mt-2 max-w-2xl text-neutral-600">
              Examples of how seekers group their search — your real applications stay private after signup.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat, i) => (
              <Reveal key={cat.title} delay={i}>
                <CategoryCard
                  href={trackRoleHref(signedIn, cat.title, '')}
                  title={cat.title}
                  blurb={cat.blurb}
                  jobsLabel={cat.jobsLabel}
                  image={cat.image}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Spotlight banner */}
      <section className="px-4 sm:px-6">
        <Reveal variant="scale" className="bg-primary-700 shadow-level-3 mx-auto max-w-6xl overflow-hidden rounded-md">
          <div className="grid items-center gap-0 lg:grid-cols-2">
            <div className="p-8 sm:p-10">
              <h2 className="text-h1 font-bold text-white">Your search ops, finally structured</h2>
              <ul className="text-body-lg text-primary-100 mt-4 space-y-2">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> Status history on every stage change
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> Companies & contacts linked to apps
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> Response & interview rate analytics
                </li>
              </ul>
              <div className="bg-surface text-body text-primary-700 shadow-level-2 mt-6 inline-flex rounded-full px-4 py-2 font-bold">
                Up to 3× clearer weekly focus
              </div>
            </div>
            <div className="relative min-h-[260px] lg:min-h-full">
              <Image
                src={unsplash.apiBanner}
                alt="Job seeker planning applications on a laptop"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Popular companies */}
      <section id="companies" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="text-h1 font-bold text-neutral-900">Companies seekers track right now</h2>
          <p className="text-body-lg mt-2 text-neutral-600">
            Marketing examples only — companies you add after signup belong to your private CRM.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COMPANIES.map((c, i) => (
            <Reveal key={c.name} delay={i} as="article">
              <div className="bg-surface shadow-level-1 hover:shadow-level-2 flex items-center gap-3 rounded-md border border-neutral-200 p-4 transition-all duration-300 hover:-translate-y-0.5">
                <span className="relative size-12 overflow-hidden rounded-xl border border-neutral-200">
                  <Image src={c.image} alt="" fill className="object-cover" sizes="48px" />
                </span>
                <div className="min-w-0">
                  <p className="text-h3 truncate font-semibold text-neutral-900">{c.name}</p>
                  <p className="text-small text-neutral-500">{c.location}</p>
                  <p className="text-small text-coral-600 font-semibold">{c.jobs} open roles tracked</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Sample jobs */}
      <section className="bg-surface border-y border-neutral-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-h1 font-bold text-neutral-900">Example roles to practice tracking</h2>
                <p className="text-body-lg mt-2 text-neutral-600">
                  Demo cards only — not live openings. “Track this role” opens a personal draft in your workspace after
                  you sign in.
                </p>
              </div>
              <Link
                href={signedIn ? '/applications/new' : '/register?callbackUrl=%2Fapplications%2Fnew'}
                className="text-body text-primary-700 cursor-pointer font-semibold transition-colors hover:text-[#117560]">
                Track your own →
              </Link>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_JOBS.map((job, i) => (
              <Reveal key={job.title} delay={i}>
                <RoleCard
                  href={trackRoleHref(signedIn, job.title, job.location)}
                  title={job.title}
                  company={job.company}
                  location={job.location}
                  salary={job.salary}
                  type={job.type}
                  image={job.image}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Mid CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal className="bg-primary-700 shadow-level-3 overflow-hidden rounded-md border border-neutral-200">
          <div className="grid items-center lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative min-h-[220px]">
              <Image
                src={unsplash.careerStart}
                alt="Professional starting a career journey"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <div className="p-8 sm:p-10">
              <h2 className="text-h1 font-bold text-white">Start your search with structure</h2>
              <p className="text-body-lg text-primary-100 mt-2">
                Credentials-only signup. Verify email once. Land in a dashboard ready for your first application.
              </p>
              <Link
                href="/register"
                className="bg-coral-600 text-body hover:bg-coral-500 mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg px-5 font-semibold text-white transition-transform hover:scale-[1.02]">
                <Upload className="size-4" />
                Create free account
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Why JobFlow */}
      <section className="bg-surface border-y border-neutral-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <h2 className="text-h1 font-bold text-neutral-900">Find your next role faster with JobFlow</h2>
            <p className="text-body-lg mt-2 max-w-2xl text-neutral-600">
              Tracking, CRM-lite, interviews, and analytics — not another disconnected notes app.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {WHY.map((item, i) => (
              <Reveal key={item.title} delay={i}>
                <div className="bg-background shadow-level-1 rounded-md border border-neutral-200 p-6">
                  <span className="bg-coral-100 text-coral-600 inline-flex size-12 items-center justify-center rounded-full">
                    <item.icon className="size-5" />
                  </span>
                  <h3 className="text-h3 mt-4 font-semibold text-neutral-900">{item.title}</h3>
                  <p className="text-body mt-2 text-neutral-600">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Value prop split */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="relative mx-auto aspect-4/3 max-w-lg">
              <div className="bg-primary-700 shadow-level-3 absolute top-0 left-0 h-[78%] w-[70%] overflow-hidden rounded-3xl" />
              <div className="border-surface shadow-level-4 absolute top-6 left-6 h-[70%] w-[62%] overflow-hidden rounded-md border-4">
                <Image src={unsplash.heroTeam} alt="" fill className="object-cover" sizes="320px" />
              </div>
              <div className="border-surface shadow-level-4 absolute right-0 bottom-0 h-[55%] w-[48%] overflow-hidden rounded-md border-4">
                <Image src={unsplash.collab} alt="" fill className="object-cover" sizes="220px" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <h2 className="text-h1 font-bold text-neutral-900">
              Millions of applications — find the tracking system that’s right for you
            </h2>
            <ul className="text-body-lg mt-5 space-y-3 text-neutral-700">
              {[
                'Kanban pipeline with automatic status history',
                'Companies, contacts, interviews, and tasks linked together',
                'Private credentials auth — no OAuth providers',
                'Analytics that respect your real JobFlow data',
              ].map((line) => (
                <li key={line} className="flex gap-2">
                  <CheckCircle2 className="text-primary-700 mt-0.5 size-4 shrink-0" />
                  {line}
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="bg-primary-700 text-body mt-6 inline-flex h-11 cursor-pointer items-center rounded-lg px-5 font-semibold text-white hover:bg-[#117560]">
              Get started
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-neutral-900 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="text-h1 font-bold text-white">What our users say</h2>
            <p className="text-body-lg mt-2 text-neutral-400">
              Job seekers who replaced chaos with a private JobFlow workspace.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i} as="article">
                <div className="shadow-level-2 flex h-full flex-col rounded-md border border-neutral-700 bg-neutral-800 p-5">
                  <div className="text-tan-500 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-body-lg mt-3 flex-1 text-neutral-100">“{t.quote}”</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="relative size-10 overflow-hidden rounded-full">
                      <Image src={t.image} alt="" fill className="object-cover" sizes="40px" />
                    </span>
                    <div>
                      <p className="text-body font-semibold text-white">{t.name}</p>
                      <p className="text-small text-neutral-400">{t.role}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="shadow-level-3 relative aspect-4/5 overflow-hidden rounded-md border border-neutral-200">
              <Image
                src={unsplash.howItWorks}
                alt="Desk setup for organized job searching"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <h2 className="text-h1 font-bold text-neutral-900">How JobFlow works</h2>
            </Reveal>
            <ol className="mt-6 space-y-5">
              {STEPS.map((step, i) => (
                <Reveal key={step.title} delay={i} as="li">
                  <div className="flex gap-4">
                    <span className="bg-primary-700 text-body inline-flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="text-h3 font-semibold text-neutral-900">{step.title}</h3>
                      <p className="text-body mt-1 text-neutral-600">{step.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Feature icons strip */}
      <section className="bg-surface border-y border-neutral-200">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { icon: Kanban, label: 'Kanban pipeline' },
            { icon: Building2, label: 'Company CRM-lite' },
            { icon: BarChart3, label: 'Conversion analytics' },
            { icon: ShieldCheck, label: 'Private by design' },
          ].map((item, i) => (
            <Reveal key={item.label} delay={i}>
              <div className="bg-background shadow-level-1 flex items-center gap-3 rounded-md border border-neutral-200 p-4">
                <span className="bg-primary-100 text-primary-700 inline-flex size-10 items-center justify-center rounded-xl">
                  <item.icon className="size-4" />
                </span>
                <p className="text-body font-semibold text-neutral-800">{item.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Articles */}
      <section className="bg-background py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <h2 className="text-h1 font-bold text-neutral-900">Guides for sharper searches</h2>
            <p className="text-body-lg mt-2 text-neutral-600">Recent notes from the JobFlow playbook.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ARTICLES.map((a, i) => (
              <Reveal key={a.title} delay={i}>
                <GuideCard href="/about" title={a.title} date={a.date} image={a.image} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-footer CTA */}
      <section className="px-4 pb-16 sm:px-6">
        <Reveal className="shadow-level-3 mx-auto grid max-w-6xl overflow-hidden rounded-md lg:grid-cols-2">
          <div className="bg-primary-700 p-8 sm:p-10">
            <p className="text-xsmall text-primary-200 inline-flex items-center gap-2 font-semibold tracking-wide uppercase">
              <Briefcase className="size-3.5" /> JobFlow
            </p>
            <h2 className="text-h1 mt-3 font-bold text-white">Ready to organize your search?</h2>
            <p className="text-body-lg text-primary-100 mt-2">
              Create a credentials account and open a private dashboard styled the same way you work.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="bg-surface text-body text-primary-700 hover:bg-primary-100 inline-flex h-11 cursor-pointer items-center rounded-lg px-5 font-semibold">
                Get started free
              </Link>
              <Link
                href="/login"
                className="text-body inline-flex h-11 cursor-pointer items-center rounded-lg border border-white/30 px-5 font-semibold text-white hover:bg-white/10">
                Sign in
              </Link>
            </div>
            <p className="text-small text-primary-200 mt-4 flex items-center gap-2">
              <Sparkles className="size-3.5" /> AI later — only after your data model is solid
            </p>
          </div>
          <div className="relative min-h-[240px]">
            <Image
              src={unsplash.collab}
              alt="Collaborators reviewing a job search plan"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </Reveal>
      </section>
    </main>
  )
}
