# Architecture — JobFlow

This file answers **how** the system is organized — flow, folders, stack, and data.

**Proposal coverage:** §§36–38, 43 (stack, Prisma models, security, project structure). Product features → PRD.md; delivery slices → Phases.md; AI behavior → Rules.md.

---

## App flow

```
Auth (Auth.js: Credentials only — email + password)
  → Email verification → Protected dashboard shell
    → Applications CRUD + Kanban pipeline
      → Companies / Contacts / Interviews / Tasks
        → Analytics (aggregations over owned data)
          → (later) AI assistants reading structured entities
```

### Layer diagram

```
UI (Next.js App Router + Server/Client Components)
  → proxy.ts (API guards + auth gates)
  → Server Actions / Route Handlers
    → lib services (permissions, domain rules)
      → Prisma + Accelerate
        → PostgreSQL
```

### Backend approach

- Server Components by default
- Domain logic in `lib/services/*` (shared by Server Actions + Route Handlers)
- Server Actions for form/UI mutations; **REST Route Handlers** under `app/api/` for FE↔BE JSON exchange
- Auth.js handlers remain at `app/api/auth/[...nextauth]`
- Server-side ownership checks on every data path
- **No OAuth providers** (no Google, no GitHub) — credentials only

### REST API surface (`app/api/`)

| Method           | Path                          | Purpose                     |
| ---------------- | ----------------------------- | --------------------------- |
| GET              | `/api/me`                     | Current user                |
| GET              | `/api/dashboard`              | KPI + chart snapshot        |
| GET              | `/api/pipeline`               | Kanban columns/cards        |
| GET/POST         | `/api/applications`           | List / create               |
| GET/PATCH/DELETE | `/api/applications/:id`       | Read / update / soft-delete |
| PATCH            | `/api/applications/:id/stage` | Move stage (+ history)      |
| GET/POST         | `/api/companies`              | List / create               |
| GET/PATCH/DELETE | `/api/companies/:id`          | Read / update / soft-delete |
| GET              | `/api/meta/stages`            | User pipeline stages        |
| GET              | `/api/meta/sources`           | User job sources            |

Browser helper: `lib/api/client.ts` (`jobFlowApi`). Responses: `{ ok: true, data }` or `{ ok: false, error }`.

External services: Resend (email), object storage for resumes later, optional AI via Vercel AI SDK (Phase 3).

---

## Auth model

- **Auth.js (NextAuth v5)** with **Credentials provider only**
- Session strategy: **JWT**
- Email verification + forgot/reset password via Resend templates (`lib/emails/`)
- One-time login token path after email verify
- Protected routes gated in root **`proxy.ts`** (Next.js 16 — replaces `middleware.ts`)
- Every query must enforce `resource.userId === session.user.id`

## Ownership model (user workspace, not org tenant / job board)

JobFlow isolates data **per user**, not per employer org and not via a shared job catalog.

```
Marketing hero / sample “Track this role”
  → Guest: register(+callback) + optional sessionStorage draft
  → Signed-in: /applications/new?jobTitle&location
    → User-owned Application (+ Company, etc.)
      → Pipeline / tasks / interviews / analytics (same userId)
```

- “Multi-tenant” in docs means **many personal workspaces**, each gated by `userId`.
- Do **not** introduce shared `JobListing`, employer accounts, or cross-user job browse for v1.
- Landing listings are marketing samples; create/track always writes into the signed-in user’s rows.

---

## Prisma + Accelerate

| Env                       | Used by                                    | Purpose                                      |
| ------------------------- | ------------------------------------------ | -------------------------------------------- |
| `DATABASE_URL`            | `prisma.config.ts` + **default runtime** (`lib/prisma.ts` via `@prisma/adapter-pg`) | Direct TCP `postgres://…`                    |
| `DATABASE_ACCELERATE_URL` | `lib/prisma.ts` when `PRISMA_USE_ACCELERATE=1` | `prisma+postgres://…` pool + `cacheStrategy` |

- Generator: `prisma-client` → `app/generated/prisma`
- Runtime default: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` — works with latest Prisma
- Accelerate (optional): `new PrismaClient({ accelerateUrl }).$extends(withAccelerate())` — only when Accelerate supports the installed client (otherwise P6006)
- Read caches: `lib/api/accelerate-cache.ts` via `accelerateArgs(...)` (no-ops unless Accelerate is enabled)
- Skip Accelerate cache for auth, writes, realtime notifications
- Prisma Postgres (`*.db.prisma.io`): adapter passes `ssl: { rejectUnauthorized: false }` for Node `pg` TLS
---

## proxy.ts (auth + API)

1. `/api/*` → `applyApiGuard` (rate limit, origin, suspicious URLs) + security headers
2. Protected app prefixes (`/dashboard`, `/applications`, …) → `auth()` gate → redirect `/login?callbackUrl=`
3. Public pages (home, login, register) skip NextAuth wrapper

Matcher: `['/api/:path*', '/((?!_next|_vercel|.*\\..*).*)']`

---

## Email

React Email + Resend under `lib/emails/`:

- `email-layout.tsx` / `email-icons.tsx`
- `auth-templates.tsx` — verify, reset, welcome, password-changed
- `send-auth-email.ts` — Resend senders; stubs to console if `RESEND_API_KEY` missing

Brand: JobFlow, teal `#14856E`.

---

## State management

- Prefer Server Components + Server Actions
- URL-driven filters/search where possible
- Client state only for interactive UI (Kanban DnD, dialogs, command menu)
- **Redux Toolkit** for client global UI state (toasts, auth flash, mobile nav, pipeline DnD board, workspace filters/header search/account menu) — explicitly approved
- Auth session remains Auth.js JWT (not mirrored into Redux)
- Domain/UI logic lives in `hooks/` (`useDebounce`, `useThrottle`, `useDisclosure`, form/action/filter/DnD hooks); presentational components stay thin
- **No other** heavy client stores beyond RTK unless approved

---

## Tech stack

| Area         | Choice                                                               |
| ------------ | -------------------------------------------------------------------- |
| Framework    | Next.js 16 App Router                                                |
| Language     | TypeScript                                                           |
| UI           | React + Tailwind + **custom** `components/ui/*`                      |
| Validation   | Zod                                                                  |
| Forms        | React Hook Form + Zod                                                |
| Client state | Redux Toolkit (`store/`) — UI/toasts/auth flash; Auth.js for session |
| ORM          | Prisma 7 + Accelerate + PostgreSQL                                   |
| Auth         | Auth.js — Credentials only                                           |
| Email        | Resend + `@react-email/*`                                            |
| Charts       | Recharts                                                             |
| Hosting      | Vercel + managed PostgreSQL                                          |

---

## Folder structure

```
job-flow/
├── app/
│   ├── (marketing)/           # Landing, about, contact, terms, privacy
│   ├── (auth)/login|register|forgot-password|reset-password|verify-email/
│   ├── (dashboard)/dashboard|applications|companies|contacts|interviews|tasks|analytics|settings/
│   ├── api/auth/[...nextauth]/
│   ├── generated/prisma/          # Prisma client output (gitignored)
│   ├── layout.tsx, globals.css
├── actions/                       # Server Actions (thin wrappers over services)
├── components/
│   ├── ui/                        # custom primitives (Button, Input, Modal, …)
│   ├── auth/ layout/ marketing/ shared/
├── lib/
│   ├── prisma.ts                  # Accelerate client
│   ├── auth.ts / auth.config.ts / auth-tokens.ts / user-auth-profile.ts
│   ├── auth/prisma-adapter.ts
│   ├── onboarding/                # default stages/sources + provisionNewUserWorkspace
│   ├── emails/                    # React Email templates + Resend senders
│   ├── api/                       # guard, http helpers, require-api-user, client
│   ├── services/                  # applications, companies, dashboard, soft-delete
│   ├── utils/ cn.ts
│   └── validations/
│   … plus app/api/* Route Handlers for JSON CRUD
├── schemas/ hooks/ types/ store/ scripts/
├── prisma/schema.prisma / migrations/ / seed.ts
├── prisma.config.ts               # CLI uses DATABASE_URL
├── proxy.ts                       # replaces middleware.ts
└── agents-rules/                  # AGENTS serial rules
```

### Naming

- Components: PascalCase
- Hooks: `useSomething.ts`
- Server actions: `*.actions.ts`
- Zod: `*.schema.ts`

### Where new features live

1. Prisma model + migration
2. Zod schema in `schemas/`
3. Server actions in `actions/`
4. UI under `components/` + routes under `app/(dashboard)/`
5. Ownership via `requireSessionUser()` / `lib/permissions` (as added)

---

## Prisma entities (full schema in `prisma/schema.prisma`)

**Auth / account (Module 1):** User, UserProfile, Account, Session, VerificationToken

**Core tracking:** Application, ApplicationStage, ApplicationStatusHistory, ApplicationActivity, Company, Contact, ApplicationContact, Interview, InterviewParticipant, Task, Reminder, JobSource

**Phase 2 docs & CRM extras:** Resume, ResumeVersion, CoverLetter, CoverLetterVersion, Skill, UserSkill, ApplicationSkill, Note, Notification, SavedView, JobSearchGoal

**Phase 3:** AIAnalysis (JSON input/output metadata)

**Rule:** relational modeling for application state — JSON only for AI metadata / saved filters.

**Seed (`prisma/seed.ts`):** demo credentials user + full UserProfile, default stages/sources, sample company/application/interview/task/goal.

---

## Analytics calculations

| Metric         | Formula                           |
| -------------- | --------------------------------- |
| Response rate  | `responses / applications × 100`  |
| Interview rate | `interviews / applications × 100` |
| Offer rate     | `offers / applications × 100`     |

---

## Security

- Server-side authorization + Zod validation
- Secure sessions + `proxy.ts` route gates
- File upload validation + size limits (when uploads land)
- Rate limits on AI and sensitive APIs
- Secrets in env only

---

## AI integration (Phase 3)

Supporting layer on structured entities — not an isolated chatbot.
