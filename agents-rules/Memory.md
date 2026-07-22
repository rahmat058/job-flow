# Memory — JobFlow

Track what is done and what is in progress. Update this file once coding starts — after each finished phase slice or meaningful decision.

---

## Completed

- 2026-07-14 — Agent rules locked from proposal + design system
- 2026-07-14 — Design tokens in `app/globals.css` + custom `components/ui/*` primitives (Button, Input, Modal, …)
- 2026-07-14 — Full Prisma schema for JobFlow (auth/profile Module 1 + all PRD entities through Phase 3 AIAnalysis)
- 2026-07-14 — `prisma/seed.ts` aligned with schema: demo user + UserProfile, 12 default stages, 9 job sources, sample company/application/interview/task/goal; `db:push` + seed succeeded
- 2026-07-14 — Marketing site: landing, about, contact, terms, privacy + shared SiteHeader / SiteFooter (Design.md)
- 2026-07-14 — Forms migrated to React Hook Form + Zod; Redux Toolkit store added (`store/`) for toasts, auth UI flash, mobile nav
- 2026-07-14 — Dashboard chrome (sidebar + header) screenshot-style; coral/tan accents in Design.md + globals; proxy auth/public redirects hardened
- 2026-07-14 — Marketing landing rebuilt (JobHunt-style sections) with Design.md teal/coral/tan + scroll/hover frame animations
- 2026-07-14 — Polished category / roles / guides cards (`section-cards.tsx` + Framer Motion hover) and JobFlow logo/header/footer chrome
- 2026-07-14 — Site-wide card radius locked to `rounded-md` (6px)
- 2026-07-14 — Marketing `SiteHeader` switched to floating pill (inset, rounded-full, level-3 shadow)
- 2026-07-15 — Dashboard `AppHeader` floating card + account dropdown (Profile / Settings / Log out)
- 2026-07-15 — Phase 1.2 Applications CRUD, filters, Kanban DnD (`@dnd-kit`), status history + activity
- 2026-07-15 — Phase 1.3 Companies CRUD + detail related applications
- 2026-07-15 — Dashboard/Analytics wired to live KPIs, weekly pipeline chart, monthly activity, MVP rates
- 2026-07-15 — Client architecture pass: custom hooks (`hooks/`), RTK `pipeline` + `workspaceUi` slices, smaller presentational components
- 2026-07-15 — `prisma/seed.ts` expanded: ≥1 demo row for every Prisma model (auth, CRM, docs, reminders, notes, notifications, saved views, AI)
- 2026-07-15 — REST API under `app/api/` for applications/companies/pipeline/dashboard/meta + shared `lib/services/*`; `jobFlowApi` client helper
- 2026-07-15 — Root `README.md` + `ARCHITECTURE.MD` rewritten CartPulse-style for portfolio
- 2026-07-15 — Application detail UX polish (hero meta, priority chips, timeline); header notifications load real DB rows (dropdown; full center still Phase 2)
- 2026-07-15 — Shared `Button` / `ButtonLink` / `EditButtonLink` across app; company + application detail cards aligned to Settings layout
- 2026-07-15 — Auth JWT resilient to Accelerate blips; `GuardedForm` blocks autofill Enter/submit until Create/Save is clicked
- 2026-07-15 — Contacts CRM CRUD (company association, REST endpoints, soft delete, contact pages) and editable profile basics in Settings
- 2026-07-15 — Phase 1.4 Tasks CRUD + complete/reopen + today’s/overdue dashboard widget; Phase 1.5 Interviews CRUD + upcoming widget; `/api/settings`
- 2026-07-15 — Shared `DataTable` (selection, sortable headers, Origin-style server pagination) on Applications / Companies / Contacts / Tasks / Interviews
- 2026-07-15 — DataTable RSC-safe: serializable column defs + pre-rendered `cells` (no `cell` functions); filter toolbar + “Showing X to Y of Z” footer UX
- 2026-07-15 — Settings: read-only profile details first; Edit settings toggles into the form (cancel/save returns to details)
- 2026-07-15 — Shared `Button` `cancel` variant (soft red outline); all form + modal Cancel buttons use it
- 2026-07-15 — Table rows: eye + edit icons + kebab menu (View/Edit/Delete); interview result badges; interview detail UX polish
- 2026-07-15 — Settings split: `/settings` application settings (timezone + date/time format dropdowns site-wide) and `/settings/profile` (person/career fields); shared `lib/datetime` formatters on lists/details/widgets
- 2026-07-15 — Status enums use `Badge`: task status + priority, application stage + priority, interview result
- 2026-07-15 — Companies industry column uses `Badge` (`status="industry"`)
- 2026-07-15 — Pipeline UX: scrollable board, cards show priority; stage column CRUD (add / rename / delete+reassign / reorder)
- 2026-07-15 — Pipeline: polished drag cards; Columns checkbox menu (default first 5 open stages)
- 2026-07-15 — Pipeline column visibility persisted on `User.pipelineVisibleStageIds` (DB, not localStorage)
- 2026-07-15 — Application form: most fields required (company, source, location, remote, employment, URL, applied date); salary + notes optional
- 2026-07-15 — Same pattern on company / contact / task / interview forms (required markers + stricter Zod); long notes / careers / reminder / checklist stay optional
- 2026-07-15 — Seed bulk: 200 companies (Unsplash `logoUrl`) + 200 contacts + 200 applications via `prisma/seed-bulk.ts`; company list/detail show `CompanyLogo`
- 2026-07-15 — Accelerate cache: env + `withAccelerate` was already wired; hot reads now pass `cacheStrategy` via `accelerateArgs` (lists/dashboard/pipeline/analytics)
- 2026-07-15 — Phase 2 Batch A: Resumes + Cover letters libraries (versions text/URL, tags); application form picks versions + JD snapshot; ApplicationContact link/unlink on application detail; company interview history; sidebar nav
- 2026-07-15 — Phase 2 Batch B: Calendar (month/week/agenda), notifications center + mark-read, goals + weekly progress, saved views on applications, dashboard follow-ups widget
- 2026-07-15 — Phase 2 Batch C/D: CSV import wizard + export, advanced analytics + dashboard week/month/follow-up KPIs, ⌘K command menu, entity notes panels (plain text)
- 2026-07-16 — Phase 2 wrap: Skills profile + application skill match, markdown notes renderer, richer activity timeline events, global `/search` + ⌘K entity hits, avatar URL + account soft-delete
- 2026-07-16 — Phase 1–2 gap close: conversion funnel + source performance, notification generation, advanced application filters/saved views, multi-entity export, remaining profile career fields
- 2026-07-16 — Seed refactor: `prisma/seed/constants.ts` + `verify.ts` (every Prisma model ≥1 row); Jest suite (`pnpm test`) for domain helpers + mocked API routes using seed IDs
- 2026-07-16 — README slimmed to setup/stack; ARCHITECTURE.MD rewritten for Phase 1–2 (feature map, flowcharts, APIs, how the app works)
- 2026-07-16 — Form validation refactor: `schemas/shared.ts` helpers; schemas aligned to latest fields (application JD/salary/closing, profile career prefs, skills); hooks + skills panels use Zod; `__tests__/unit/schemas.test.ts`
- 2026-07-16 — Landing hero: male professional image; Start tracking routes guests → register(+callback) and signed-in users → `/applications/new` with jobTitle/location prefill
- 2026-07-16 — Favicon / app icons: teal `#14856E` JF mark (`app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`) matching header logo tile
- 2026-07-16 — Ownership model locked: personal ATS per `userId` (not job board / employer tenant); landing copy + guest draft stash clarify Track ≠ Apply-to-employer
- 2026-07-17 — Global `not-found`, `error`, and `global-error` pages with JobFlow status-screen UI (teal brand, calm CTAs)
- 2026-07-17 — README + ARCHITECTURE.MD refreshed for ownership model, hero list search, status pages, filter toolbar, callbackUrl behavior
- 2026-07-22 — Fixed login P6006 for Prisma 7.9: runtime defaults to direct `DATABASE_URL` + `@prisma/adapter-pg`; Accelerate is opt-in via `PRISMA_USE_ACCELERATE=1`

---

## Currently working on

- File: —
- Branch: —
- Task: Phase 1–2 complete; Prisma direct TCP default — Phase 3 deferred
- Blocker: —

---

## Decisions

- **Prisma pin:** Prefer latest `@prisma/client` / `prisma`. Runtime defaults to direct `DATABASE_URL` via `@prisma/adapter-pg` because Accelerate often returns P6006 on brand-new Prisma releases. Set `PRISMA_USE_ACCELERATE=1` only when Accelerate supports the installed client version.
- Product name: **JobFlow** (tagline: intelligent workspace for managing and analyzing your job search). Alternatives discarded for v1 branding.
- Delivery order: Phase 1 tracking MVP → Phase 2 productivity/analytics → Phase 3 AI on structured data
- Folder layout: root `app/`, `lib/`, `components/`, `proxy.ts` — not `src/`
- Auth: **Credentials only** (no Google / GitHub OAuth)
- Stack: Next.js App Router, TypeScript, Tailwind, **custom UI components**, Prisma 7 + Accelerate, Auth.js, Zod, RHF, Resend/React Email, Recharts, Vercel
- Visual system: JobFlow Design System v1.0 (teal primary `#14856E`, Geist + Geist Mono, slate neutrals, Tailwind default `rounded-*`, **lucide-react** icons)
- UI rule: radio, checkbox, button, card, input, badge, modal, alert, table, etc. are hand-built under `components/ui/`
- Email: React Email templates under `lib/emails/` with JobFlow brand copy
- AI never invents experience; never auto-changes status without user confirmation
- Relational Prisma model preferred over JSON application blobs (JSON only for SavedView.filters + AIAnalysis I/O)
- Full DB schema landed up-front (Phases 1–3 entities) so later slices do not reshape core relations; soft-delete via `deletedAt` on User and major resources
- Application stages + job sources are **per-user** (defaults cloned at seed/register) for custom pipelines/sources
- Dashboard accents locked from layout mock: coral `#FF8B7E`, tan `#E9D8B4`, page bg `#F4F7F6`; active nav = solid teal + white
- React Hook Form + Zod for all forms; Redux Toolkit for client global UI state (`store/`) — Auth.js remains session source of truth
- Demo seed credentials: `demo@jobflow.dev` / `JobFlowDemo1!`
- Test runner: **Jest** (user preference) for unit + mocked route tests; Rules.md Vitest note superseded for this repo
- Seed verification: `verifySeedCoverage()` fails seed if any Prisma model has 0 rows
- Marketing routes live under `app/(marketing)/`; auth under `app/(auth)/`; register provisions default stages/sources via `lib/onboarding/`
- Proposal §§1–46 mapped into agent-rules — 2026-07-14; structure scaffold 2026-07-14
- Kanban uses `@dnd-kit/core` + sortable; stage moves write `ApplicationStatusHistory` + `ApplicationActivity`
- App chrome header floats as `rounded-md` card; marketing header floats as pill
- RTK stores interactive client UI only: toasts/mobile nav, pipeline DnD board, workspace filters/header search/account menu — server data stays in RSC + URL
- Shared hooks under `hooks/`: debounce, throttle, disclosure, action-toast, domain form/filter/DnD hooks
- Avatar on profile is an **image URL** for Phase 2 (file upload waits on storage provider decision: R2 / S3 / Vercel Blob)
- Account deletion soft-deletes the User (`deletedAt`), clears password/sessions, and anonymizes email
- **Ownership:** one user = one private workspace. “Track / apply” in JobFlow means save into **my** pipeline. No shared `JobListing`, employer inbox, or org multi-tenancy in v1 (PRD non-goal)

---

## Open questions

- Final file-storage provider among R2 / S3 / Vercel Blob
- Whether local Postgres or Prisma Postgres cloud for day-to-day dev
