# JobFlow — Architecture

This document explains **how JobFlow works**: product areas, request flow, folder layout, data model, APIs, and feature behavior. Product scope and delivery order live in [agents-rules/](./agents-rules/); setup lives in [README.md](./README.md).

**Status:** Phase 1 (tracking MVP) and Phase 2 (productivity / CRM / analytics) are implemented. Phase 3 (AI assistants) is deferred — schema includes `AIAnalysis` for future work.

**Last updated:** 2026-07-17 — ownership model, marketing hero → list filters, status pages, filter toolbar layout, auth `callbackUrl` + query preservation.

---

## What JobFlow is

JobFlow is a **personal job-search workspace** (ATS-style tracker). Each signed-in user owns their pipeline stages, applications, companies, contacts, documents, calendar items, goals, and analytics. Isolation is **`userId === session.user.id`** — many users, each with a private dataset. There is **no** shared org/employer tenant and **no** public job board catalog.

| Term                  | Meaning in JobFlow                                                        |
| --------------------- | ------------------------------------------------------------------------- |
| Tenant                | The individual **User** (one private workspace)                           |
| Company / Application | Records **you** create to track _your_ search                             |
| Track / Apply         | Save an opportunity into **your** pipeline (does not message an employer) |
| Monitor               | Pipeline, tasks, interviews, follow-ups, analytics on **your** rows       |

Users typically:

1. Discover a role elsewhere (LinkedIn, company site, referral, …) **or** search roles already tracked in JobFlow
2. Register → verify email → land on the dashboard (or return via `callbackUrl`)
3. **Track** new roles as user-owned Applications; move cards on the Kanban pipeline
4. Schedule interviews and tasks; get follow-up and deadline notifications
5. Attach resume / cover-letter versions and track skill match
6. Review funnel / source analytics and export or import CSV data

### Marketing → workspace entry

| UI                         | Signed in                                                              | Guest                                     |
| -------------------------- | ---------------------------------------------------------------------- | ----------------------------------------- |
| Landing **Search** (hero)  | `/applications?q=&location=` — filters the applications table          | `/register?callbackUrl=` same list URL    |
| Sample **Track this role** | `/applications/new?draftTitle=&draftLocation=` — new application draft | Register with that draft as `callbackUrl` |
| Marketing header           | Dashboard + avatar → `/settings/profile`                               | Sign in / Get started                     |

Helpers: `lib/marketing/hero-track.ts`. Draft query keys (`draftTitle` / `draftLocation`) stay separate from list filter keys (`q` / `location`) so they never collide.

```mermaid
flowchart LR
  subgraph publicZone [Public marketing]
    Landing[Landing hero]
    Auth[Register / Login]
  end
  subgraph privateZone [Private per userId]
    List["/applications?q&location"]
    NewApp["/applications/new"]
    Monitor[Pipeline Tasks Interviews Analytics]
  end
  Landing -->|"Search"| List
  Landing -->|"Track this role"| NewApp
  Landing -->|guest| Auth
  Auth -->|callbackUrl| List
  Auth -->|callbackUrl| NewApp
  List --> Monitor
  NewApp --> Monitor
```

---

## How a request works

```mermaid
flowchart TB
  Browser["Browser / Client Components"]
  Proxy["proxy.ts\nAPI guards + auth gates"]
  RSC["Server Components\n(pages load data)"]
  Actions["Server Actions\n(actions/*.actions.ts)"]
  API["Route Handlers\n(app/api/**/route.ts)"]
  Services["lib/services/*\nownership + domain rules"]
  Prisma["Prisma Client + Accelerate\n(lib/prisma.ts)"]
  DB[(PostgreSQL)]

  Browser --> Proxy
  Proxy --> RSC
  Proxy --> Actions
  Proxy --> API
  RSC --> Services
  Actions --> Services
  API --> Services
  Services --> Prisma
  Prisma --> DB
```

| Layer                   | Responsibility                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| **`proxy.ts`**          | Rate/origin guards on `/api/*`; session gate on workspace routes; public marketing/auth skip |
| **RSC pages**           | Default data load for lists, detail, dashboard, analytics                                    |
| **Server Actions**      | Form create/update/delete → shared services                                                  |
| **REST API**            | JSON for client fetches (`jobFlowApi`), DnD stage moves, export downloads                    |
| **`lib/services/*`**    | Single source of domain logic + ownership checks (never duplicated in actions vs routes)     |
| **Prisma + Accelerate** | Queries; hot reads use `cacheStrategy` via `accelerateArgs`                                  |

**API envelope:** `{ ok: true, data, message? }` or `{ ok: false, error }` with HTTP status. Browser helper: `lib/api/client.ts`.

---

## High-level product flow

```mermaid
flowchart LR
  subgraph Public
    M[Marketing site]
    A[Auth: register / login / reset]
  end

  subgraph Workspace
    D[Dashboard]
    P[Pipeline + Applications]
    C[Companies + Contacts]
    I[Interviews + Tasks + Calendar]
    Doc[Resumes + Cover letters + Skills]
    An[Analytics + Goals + Export/Import]
  end

  M --> A
  A --> D
  D --> P
  D --> C
  D --> I
  P --> Doc
  D --> An
```

```
Auth (Credentials only)
  → Email verification → Dashboard shell
    → Applications + Kanban pipeline
      → Companies / Contacts / Interviews / Tasks
        → Documents (resumes, cover letters) + Skills
          → Calendar / Notifications / Goals / Notes
            → Analytics + Import / Export + Global search
              → (Phase 3) AI reading structured entities
```

---

## Route groups

| Area      | Route group                                          | Shell                     | Access                                             |
| --------- | ---------------------------------------------------- | ------------------------- | -------------------------------------------------- |
| Marketing | `app/(marketing)/`                                   | Site header / footer      | Everyone                                           |
| Auth      | `app/(auth)/`                                        | Minimal auth layout       | Guests (signed-in → `callbackUrl` or `/dashboard`) |
| Workspace | `app/(dashboard)/`                                   | Sidebar + floating header | Signed-in users                                    |
| API       | `app/api/`                                           | —                         | Session cookie (except NextAuth)                   |
| Status    | `app/not-found.tsx`, `error.tsx`, `global-error.tsx` | Status screen             | Everyone                                           |

### Marketing routes

| Route                 | Purpose                                    |
| --------------------- | ------------------------------------------ |
| `/`                   | Landing (hero search + sample track cards) |
| `/about`              | About JobFlow                              |
| `/contact`            | Contact                                    |
| `/terms` / `/privacy` | Legal                                      |

### Auth routes

| Route                                  | Purpose                                               |
| -------------------------------------- | ----------------------------------------------------- |
| `/login`                               | Credentials sign-in (+ demo credentials helper)       |
| `/register`                            | Account + verification email + default stages/sources |
| `/verify-email`                        | Token handler (preserves `callbackUrl`)               |
| `/forgot-password` / `/reset-password` | Password recovery                                     |

### Workspace routes (implemented)

| Route                                             | Feature                                                                 |
| ------------------------------------------------- | ----------------------------------------------------------------------- |
| `/dashboard`                                      | KPIs, charts, today’s tasks, upcoming interviews, follow-ups            |
| `/applications` (+ `/new`, `/[id]`, `/[id]/edit`) | Application CRUD, filters, saved views, timeline, skill match, contacts |
| `/pipeline`                                       | Kanban DnD, stage column CRUD, column visibility                        |
| `/companies` (+ CRUD)                             | Company CRM + related apps / contacts / interviews                      |
| `/contacts` (+ CRUD)                              | Contact CRM linked to companies / applications                          |
| `/interviews` (+ CRUD)                            | Schedule, results, checklist, participants                              |
| `/tasks` (+ CRUD)                                 | Open / complete / reopen, due dates, overdue                            |
| `/calendar`                                       | Month / week / agenda (interviews, tasks, deadlines, reminders)         |
| `/resumes` / `/cover-letters`                     | Versioned document libraries + tags                                     |
| `/skills`                                         | User skills profile                                                     |
| `/analytics`                                      | Funnel, rates, source performance, breakdowns                           |
| `/goals`                                          | Weekly job-search goals + live progress                                 |
| `/notifications`                                  | Center + mark read (rule-generated alerts)                              |
| `/search`                                         | Global entity search                                                    |
| `/import` / `/export`                             | CSV import wizard; CSV/JSON export                                      |
| `/settings`                                       | Timezone + date/time display prefs                                      |
| `/settings/profile`                               | Career profile, avatar URL, soft-delete account                         |

### Status pages

| File                   | When                                      |
| ---------------------- | ----------------------------------------- |
| `app/not-found.tsx`    | Unknown routes / `notFound()`             |
| `app/error.tsx`        | Segment runtime errors (Try again + home) |
| `app/global-error.tsx` | Root layout failure (own `html`/`body`)   |

Shared layout: `components/shared/status-screen.tsx`. Brand icons: `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png` (JF teal mark).

---

## Feature map (how each area works)

### 1. Authentication & onboarding

- Auth.js v5 **Credentials** provider only (no Google/GitHub).
- JWT sessions; Prisma adapter for Account/Session/VerificationToken rows.
- Register → hash password → verification email (Resend or console stub) → `provisionNewUserWorkspace` clones **12 default stages** and **9 job sources** per user.
- Forgot/reset/welcome templates under `lib/emails/`.
- Soft-delete account anonymizes email, clears password/sessions, sets `User.deletedAt`.
- `proxy.ts` sends unauthenticated users to `/login?callbackUrl=` with **full path + query**; signed-in users hitting auth pages are redirected to `callbackUrl` (safe internal path) or `/dashboard`.

### 2. Applications

- Full CRUD with soft-delete (`deletedAt`).
- Required fields (company, source, location, remote, employment, URL, applied date); salary / notes optional.
- JD snapshot fields (description, requirements, responsibilities, benefits) on create/edit/detail.
- Link resume version + cover-letter version; link/unlink application contacts.
- **Status history** + **activity timeline** on every stage change and on notes / interviews / contacts / offer / rejection / assessment events.
- List filters (URL-driven): **Search (`q`)**, **Location**, priority, company; under More filters: stage, source, remote, employment, resume, date range, salary, skill — **saved views** store filter JSON.
- Filter Redux sync (`hooks/use-applications-filters.ts`) only runs on `/applications` and hydrates from the URL first so stale client state cannot overwrite hero `?q=` with an old `location`.

### 3. Pipeline (Kanban)

- Board from `/api/pipeline` / pipeline service; cards drag with `@dnd-kit`.
- Drop calls stage PATCH → updates application stage + history + activity in one service path.
- Stage columns: add / rename / reorder / delete-with-reassign.
- Visible columns persisted on `User.pipelineVisibleStageIds` (DB, not localStorage).

### 4. Companies & contacts

- Companies are first-class (logo URL, industry, careers URL, soft-delete).
- Company detail: related applications, contacts, interview history.
- Contacts belong to a user and optionally a company; soft-delete; linkable to applications via `ApplicationContact`.

### 5. Interviews & tasks

- Interviews: scheduled time, type, result, notes, prep checklist, participants.
- Tasks: status / priority / due date; complete & reopen; dashboard widgets for today + overdue.
- Reminders can attach to tasks; calendar aggregates interviews, tasks, closing deadlines, reminders.

### 6. Documents & skills

- **Resume** / **Cover letter** libraries with versions (text body and/or URL) and tags.
- Application form/detail picks specific versions.
- **Skills** catalog + `UserSkill` profile; `ApplicationSkill` for job requirements; match panel computes % matched vs missing (`lib/skills/match.ts`).

### 7. Notes, notifications, follow-ups

- Entity notes on application / company / contact / interview; markdown rendered via `lib/markdown/to-html.ts` (no extra deps).
- Notifications: interview, deadline, follow-up, reminder, system — generated by `notification-sync.service` on dashboard/notifications load; mark-read in center + header dropdown.
- Smart follow-ups: rule-based recommendations (stale apps, interview prep, recruiter touch, deadlines) on the dashboard.

### 8. Calendar, goals, search, command menu

- Calendar views: month / week / agenda over owned events.
- Goals: weekly targets (e.g. applications, contacts) with live progress.
- Global search: `/search` + header + ⌘K entity hits (`/api/search`).
- ⌘K command menu for navigation and search.

### 9. Dashboard & analytics

- Snapshot: totals, active, interviews, offers, week/month counts, follow-ups required.
- Charts: weekly pipeline, monthly activity, **conversion funnel**, source performance (apps / interviews / offers + rates).
- Extra breakdowns: resume / role / location / remote; rejection / ghost-style rates where data exists.

| Metric         | Formula                           |
| -------------- | --------------------------------- |
| Response rate  | `responses / applications × 100`  |
| Interview rate | `interviews / applications × 100` |
| Offer rate     | `offers / applications × 100`     |

Helpers: `lib/dashboard/metrics.ts`, `lib/services/dashboard.service.ts`.

### 10. Import / export

- CSV import wizard: upload → map columns → validate → preview → import (`import.service`).
- Export applications, companies, contacts, interviews as CSV or JSON (`export.service` + `/api/export/*`).

### 11. Settings

- `/settings` — timezone, date format, time format (site-wide formatters in `lib/datetime`).
- `/settings/profile` — name, headline, locations, remote preference, target roles, salary, avatar URL, account deletion.

### 12. Shared UI patterns

- Custom design-system primitives in `components/ui/*` (Button, Input, Modal, Badge, DataTable, …).
- Lists use RSC-safe `DataTable` (serializable columns + pre-rendered cells, server pagination).
- Forms: React Hook Form + Zod (`schemas/`, shared helpers in `schemas/shared.ts`) + `GuardedForm` (blocks accidental Enter submit).
- Redux Toolkit only for interactive chrome: toasts, mobile nav, pipeline DnD, workspace UI (search, menus, application filters) — **not** server data.
- Status / empty experiences: `StatusScreen`, `EmptyState`.

---

## Project structure

```
job-flow/
├── app/
│   ├── (marketing)/              # Public marketing site
│   ├── (auth)/                   # Login, register, verify, password reset
│   ├── (dashboard)/              # Private workspace pages (see route table)
│   ├── api/                      # REST + Auth.js handlers
│   ├── generated/prisma/         # Prisma Client output (generated)
│   ├── not-found.tsx / error.tsx / global-error.tsx
│   ├── favicon.ico / icon.svg / apple-icon.png
│   ├── layout.tsx
│   └── globals.css               # Design tokens
├── actions/                      # Thin Server Actions → services
├── components/
│   ├── applications/ | companies/ | contacts/ | interviews/ | tasks/
│   ├── dashboard/ | marketing/ | auth/ | layout/ | shared/
│   └── ui/                       # Design-system primitives
├── hooks/                        # debounce, forms, filters, DnD, header search, …
├── lib/
│   ├── api/                      # guards, http helpers, jobFlowApi, Accelerate cache
│   ├── marketing/                # hero-track (search vs draft hrefs)
│   ├── services/                 # Domain logic (one module per resource)
│   ├── emails/                   # React Email + Resend
│   ├── onboarding/               # Default stages/sources + provision workspace
│   ├── dashboard/ | datetime/ | markdown/ | skills/ | saved-views/ | activity/
│   ├── auth*.ts
│   └── prisma.ts
├── store/slices/                 # RTK: ui, authUi, pipeline, workspaceUi
├── schemas/                      # Zod schemas (+ shared.ts helpers)
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts                   # Demo user + full-schema coverage
│   ├── seed-bulk.ts              # Bulk companies/contacts/applications
│   └── seed/                     # constants + verifySeedCoverage
├── __tests__/                    # Jest unit + mocked API route tests
├── proxy.ts                      # Next.js 16 edge proxy (replaces middleware)
├── agents-rules/                 # PRD, Architecture notes, Phases, Design, Memory
└── types/                        # Ambient types (e.g. Jest globals)
```

### Where new features go

1. Prisma model + `db:push` / migrate
2. Zod schema in `schemas/`
3. Domain logic in `lib/services/`
4. Thin Server Action and/or `app/api` route
5. UI under `components/` + page under `app/(dashboard)/`
6. Always enforce `resource.userId === session.user.id`

---

## REST API surface

| Method           | Path                          | Purpose                     |
| ---------------- | ----------------------------- | --------------------------- |
| *                | `/api/auth/[...nextauth]`     | Sign-in, sign-out, session  |
| GET              | `/api/me`                     | Current user                |
| GET              | `/api/dashboard`              | KPI + chart snapshot        |
| GET              | `/api/pipeline`               | Kanban columns / cards      |
| GET/POST         | `/api/applications`           | List / create               |
| GET/PATCH/DELETE | `/api/applications/:id`       | Read / update / soft-delete |
| PATCH            | `/api/applications/:id/stage` | Move stage (+ history)      |
| GET/POST         | `/api/companies`              | List / create               |
| GET/PATCH/DELETE | `/api/companies/:id`          | Read / update / soft-delete |
| GET/POST         | `/api/contacts`               | List / create               |
| GET/PATCH/DELETE | `/api/contacts/:id`           | Read / update / soft-delete |
| GET/POST         | `/api/tasks`                  | List / create               |
| GET/PATCH/DELETE | `/api/tasks/:id`              | Read / update / soft-delete |
| PATCH            | `/api/tasks/:id/complete`     | Complete / reopen           |
| GET/POST         | `/api/interviews`             | List / create               |
| GET/PATCH/DELETE | `/api/interviews/:id`         | Read / update / soft-delete |
| GET/POST         | `/api/resumes`                | List / create               |
| GET/PATCH/DELETE | `/api/resumes/:id`            | Read / update / soft-delete |
| GET/POST         | `/api/cover-letters`          | List / create               |
| GET/PATCH/DELETE | `/api/cover-letters/:id`      | Read / update / soft-delete |
| GET              | `/api/search`                 | Global search hits          |
| GET              | `/api/settings`               | Profile + display prefs     |
| PATCH            | `/api/settings`               | Update prefs / profile      |
| GET              | `/api/meta/stages`            | User pipeline stages        |
| GET              | `/api/meta/sources`           | User job sources            |
| GET              | `/api/export/applications`    | CSV / JSON export           |
| GET              | `/api/export/companies`       | CSV / JSON export           |
| GET              | `/api/export/contacts`        | CSV / JSON export           |
| GET              | `/api/export/interviews`      | CSV / JSON export           |

Additional mutations (goals, notes, notifications, saved views, import, stages CRUD, skills) primarily go through **Server Actions** over the same services layer.

---

## Domain services (`lib/services/`)

| Service                                           | Owns                             |
| ------------------------------------------------- | -------------------------------- |
| `applications` / `stages` / `pipeline-visibility` | Apps, stage moves, column config |
| `companies` / `contacts`                          | CRM                              |
| `interviews` / `tasks`                            | Schedule + todos                 |
| `resumes` / `cover-letters` / `skills`            | Documents + skill match data     |
| `dashboard` / `calendar` / `follow-ups`           | Aggregations + widgets           |
| `notifications` / `notification-sync`             | Read + rule generation           |
| `goals` / `saved-views` / `notes`                 | Productivity                     |
| `import` / `export` / `search`                    | Data IO + discovery              |
| `settings` / `activity` / `soft-delete`           | Account prefs, timeline, deletes |
| `result`                                          | Typed `ok` / `fail` helpers      |

---

## Data model (Prisma)

**Auth / account:** User, UserProfile, Account, Session, VerificationToken

**Tracking:** Application, ApplicationStage, ApplicationStatusHistory, ApplicationActivity, Company, Contact, ApplicationContact, Interview, InterviewParticipant, Task, Reminder, JobSource

**Docs & CRM extras:** Resume, ResumeVersion, CoverLetter, CoverLetterVersion, Skill, UserSkill, ApplicationSkill, Note, Notification, SavedView, JobSearchGoal

**Phase 3 placeholder:** AIAnalysis (JSON input/output metadata)

**Modeling rules**

- Relational application state — JSON only for `SavedView.filters` and AI I/O.
- Soft-delete via `deletedAt` on User and major resources.
- Stages + job sources are **per-user** (cloned at register/seed).

### Seed

- `prisma/seed.ts` + `seed-bulk.ts` + `seed/constants.ts` + `seed/verify.ts`
- Demo: `demo@jobflow.dev` / `JobFlowDemo1!`
- Seed **fails** if any Prisma model has fewer than 1 row after run
- Bulk set: ~200 companies (logos), contacts, and applications for dense demos

### Database env split

| Env                       | Used by                            | Purpose                |
| ------------------------- | ---------------------------------- | ---------------------- |
| `DATABASE_URL`            | Prisma CLI (migrate / push / seed) | Direct TCP             |
| `DATABASE_ACCELERATE_URL` | `lib/prisma.ts` runtime            | Pool + `cacheStrategy` |

Do not Accelerate-cache auth, writes, or realtime notification reads.

---

## Auth & security

```mermaid
flowchart TD
  Req[Incoming request] --> IsApi{Path starts with /api?}
  IsApi -->|Yes| Guard[applyApiGuard\nrate · origin · suspicious URL]
  Guard --> ApiHandler[Route Handler]
  IsApi -->|No| IsPublic{Marketing / auth public?}
  IsPublic -->|Yes| Page[Render page]
  IsPublic -->|No| Session{Valid JWT?}
  Session -->|No| Login["/login?callbackUrl=path+query"]
  Session -->|Yes| Workspace[Dashboard layout + page]
```

- Ownership check on every service read/write.
- Zod validation on writes.
- Soft-delete preferred over hard delete.
- `API_GUARDS_DISABLED=1` only for local debugging.
- Phase 3 AI must never invent experience or auto-change status without confirmation.
- Open-redirect safe: `safeInternalPath()` only allows same-origin relative paths.

Protected workspace prefixes (non-exhaustive): `/dashboard`, `/applications`, `/pipeline`, `/companies`, `/contacts`, `/interviews`, `/tasks`, `/analytics`, `/settings`, `/resumes`, `/cover-letters`, `/skills`, `/calendar`, `/notifications`, `/goals`, `/search`, `/import`, `/export`.

---

## State management

| Layer             | Role                                                                          |
| ----------------- | ----------------------------------------------------------------------------- |
| Auth.js JWT       | Session source of truth                                                       |
| RSC + Prisma      | Server data                                                                   |
| URL search params | Filters / pagination / search (source of truth for list filters)              |
| Redux Toolkit     | Toasts, auth flash, mobile nav, pipeline DnD, workspace chrome + filter draft |
| Custom hooks      | Debounce, disclosure, forms, filters, DnD, header search, hero track          |

Slices: `ui`, `authUi`, `pipeline`, `workspaceUi`. No TanStack Query required for current phases.

---

## Testing

| Piece             | Location                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| Runner            | Jest + ts-jest (`jest.config.cjs`)                                                                |
| Domain unit tests | `__tests__/unit/` (skill match, filters, markdown, funnel formulas, hero-track, schemas, results) |
| API route tests   | `__tests__/api/routes.test.ts` (mocked services + auth)                                           |
| Seed checklist    | `__tests__/seed/coverage.test.ts`                                                                 |
| Types             | `types/jest.d.ts` referenced from `tsconfig.json`                                                 |

```bash
pnpm test
```

---

## Design patterns

```
UI / Action / API  →  lib/services/*.ts  →  Prisma  →  PostgreSQL
```

| Pattern           | Where                         | Purpose                                  |
| ----------------- | ----------------------------- | ---------------------------------------- |
| Service           | `lib/services/`               | Business rules + ownership               |
| Action            | `actions/*.actions.ts`        | Form mutations                           |
| Route             | `app/api/**/route.ts`         | JSON CRUD / export                       |
| Result            | `lib/services/result.ts`      | Typed ok / err                           |
| Presentational UI | `components/*`                | Thin; data owned by page/hook            |
| Design tokens     | `app/globals.css` + Design.md | Teal `#14856E`, coral/tan accents, Geist |

---

## Phase status

| Phase | Focus                                                                                            | Status   |
| ----- | ------------------------------------------------------------------------------------------------ | -------- |
| **1** | Auth, applications, pipeline, companies, tasks, interviews, dashboard                            | Done     |
| **2** | CRM, docs, calendar, goals, notifications, analytics depth, import/export, search, skills, notes | Done     |
| **3** | AI extraction, skill-gap assist, drafts, insights (on structured data only)                      | Deferred |

Delivery criteria: [agents-rules/Phases.md](./agents-rules/Phases.md).

---

## Tech stack summary

| Area               | Choice                                      |
| ------------------ | ------------------------------------------- |
| Framework          | Next.js 16 App Router                       |
| Language           | TypeScript                                  |
| UI                 | React + Tailwind + custom `components/ui/*` |
| Validation / forms | Zod + React Hook Form                       |
| Client state       | Redux Toolkit                               |
| ORM                | Prisma 7 + Accelerate + PostgreSQL          |
| Auth               | Auth.js — Credentials only                  |
| Email              | Resend + React Email                        |
| Charts / DnD       | Recharts · `@dnd-kit`                       |
| Tests              | Jest                                        |
| Hosting            | Vercel + managed PostgreSQL                 |

Setup and env: **[README.md](./README.md)**.
