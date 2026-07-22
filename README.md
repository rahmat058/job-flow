# JobFlow

![JobFlow landing page](https://res.cloudinary.com/dcsmzfbrd/image/upload/v1784700291/personal-projects/job-flow_n1yrdw.png)

**JobFlow** is a full-stack **personal job application tracking** workspace (ATS-style). Track applications through a customizable pipeline, manage companies and contacts, schedule interviews and tasks, store resumes and cover letters, and review live analytics — all in one signed-in workspace.

**Tagline:** An intelligent workspace for managing and analyzing your job search.

It is **not** a public job board or employer marketplace. Each user owns a private dataset (`userId` isolation). Marketing “search” filters **your** applications; “Track this role” opens a personal draft.

How the system is structured (features, request flow, data model, APIs): **[ARCHITECTURE.MD](./ARCHITECTURE.MD)**.  
Product scope, phases, design tokens, agent rules: **[agents-rules/](./agents-rules/)** (start with [AGENTS.md](./AGENTS.md)).

---

## What’s included (Phase 1–2)

| Area         | Highlights                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Auth         | Credentials only, email verify, forgot/reset, soft-delete account                                  |
| Tracking     | Applications CRUD, Kanban pipeline, stage history, advanced filters + saved views                  |
| CRM          | Companies, contacts, application↔contact links                                                     |
| Schedule     | Interviews, tasks, calendar, reminders, follow-ups                                                 |
| Docs         | Resume / cover-letter versions, skills profile + match                                             |
| Insights     | Dashboard KPIs, funnel, source performance, goals                                                  |
| Productivity | Notes (markdown), notifications, ⌘K + `/search`, CSV import/export                                 |
| Marketing    | Landing hero search → `/applications?q=&location=`; sample “Track this role” → `/applications/new` |
| UX chrome    | Custom UI kit, JF favicon, global `not-found` / `error` / `global-error` pages                     |

**Phase 3 (AI)** is deferred — schema includes `AIAnalysis` for later work.

---

## Tech stack

### Core

<div>
<img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white">
<img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black">
<img src="https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white">
<img src="https://img.shields.io/badge/TypeScript_5.9-007ACC?style=for-the-badge&logo=typescript&logoColor=white">
<img src="https://img.shields.io/badge/Node.js_24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white">
<img src="https://img.shields.io/badge/Motion-000000?style=for-the-badge&logo=framer&logoColor=white">
<img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
</div>

### Database & validation

<div>
<img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white">
<img src="https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white">
<img src="https://img.shields.io/badge/Zod_4-3E63DD?style=for-the-badge&logo=zod&logoColor=white">
<img src="https://img.shields.io/badge/React_Hook_Form-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white">
</div>

### Auth, state & email

<div>
<img src="https://img.shields.io/badge/NextAuth_v5-000000?style=for-the-badge&logo=auth0&logoColor=white">
<img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white">
<img src="https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white">
<img src="https://img.shields.io/badge/React_Email-000000?style=for-the-badge&logo=react&logoColor=61DAFB">
</div>

### UI & tooling

<div>
<img src="https://img.shields.io/badge/Custom_UI-14856E?style=for-the-badge&logo=react&logoColor=white">
<img src="https://img.shields.io/badge/Lucide-000000?style=for-the-badge&logo=lucide&logoColor=white">
<img src="https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge&logo=apacheecharts&logoColor=white">
<img src="https://img.shields.io/badge/dnd--kit-000000?style=for-the-badge&logo=react&logoColor=black">
<img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white">
<img src="https://img.shields.io/badge/ESLint_9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white">
<img src="https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black">
</div>

| Layer           | Choice                                                                 |
| --------------- | ---------------------------------------------------------------------- |
| Framework       | Next.js 16 App Router, React 19, TypeScript                            |
| Styling         | Tailwind CSS 4 + custom `components/ui/*` (not shadcn)                 |
| Database        | PostgreSQL via Prisma 7 + Prisma Accelerate                            |
| Auth            | Auth.js v5 — **credentials only** (no OAuth)                           |
| Forms           | React Hook Form + Zod (`schemas/`, helpers in `schemas/shared.ts`)     |
| Client UI state | Redux Toolkit (`store/`) — toasts, nav, pipeline DnD, workspace chrome |
| Charts / DnD    | Recharts · `@dnd-kit`                                                  |
| Email           | Resend + React Email                                                   |
| Tests           | Jest + ts-jest                                                         |
| Hosting         | Vercel + managed PostgreSQL                                            |

---

## Prerequisites

| Requirement    | Version / notes                                         |
| -------------- | ------------------------------------------------------- |
| **Node.js**    | `>=24.11.0` (`package.json` engines)                    |
| **pnpm**       | Package manager for this repo                           |
| **PostgreSQL** | Local instance or hosted Postgres (plus Accelerate URL) |

---

## First-time setup

### 1. Clone and install

```bash
cd job-flow
pnpm install
```

### 2. Environment variables

```bash
cp .env.example .env
```

| Variable                        | Required | Notes                                                                   |
| ------------------------------- | -------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`                  | Yes      | Direct `postgres://…` for migrate / `db:push` / `db:seed`               |
| `DATABASE_ACCELERATE_URL`       | Yes      | Prisma Accelerate `prisma+postgres://…` — app runtime (`lib/prisma.ts`) |
| `AUTH_SECRET`                   | Yes      | `openssl rand -base64 32`                                               |
| `AUTH_URL`                      | Yes      | `http://localhost:3000` for local dev                                   |
| `NEXT_PUBLIC_APP_URL`           | Yes      | Same as `AUTH_URL` locally                                              |
| `RESEND_API_KEY` + `EMAIL_FROM` | Optional | Verification, password reset, welcome emails                            |
| `API_GUARDS_DISABLED=1`         | Optional | Local debugging only — disables API rate/origin guards                  |

Without Resend, auth emails are stubbed to the console so local signup/reset still works.

### 3. Database

```bash
pnpm db:push        # apply Prisma schema + generate client
pnpm db:seed        # demo user + ≥1 row for every Prisma model (+ bulk demo set)
```

`postinstall` runs `prisma generate` after `pnpm install`.

### 4. Start the dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo account

Seeded by `pnpm db:seed` (also shown on the login page via **Use demo**):

| Email              | Password        | Entry        |
| ------------------ | --------------- | ------------ |
| `demo@jobflow.dev` | `JobFlowDemo1!` | `/dashboard` |

---

## Scripts

| Command                     | Description                                    |
| --------------------------- | ---------------------------------------------- |
| `pnpm dev`                  | Next.js dev server                             |
| `pnpm build` / `pnpm start` | Production build / run                         |
| `pnpm lint`                 | ESLint                                         |
| `pnpm typecheck`            | `tsc --noEmit`                                 |
| `pnpm test`                 | Jest unit + mocked API route tests             |
| `pnpm test:watch`           | Jest watch mode                                |
| `pnpm test:coverage`        | Jest with coverage                             |
| `pnpm db:push`              | Push schema + regenerate Prisma Client         |
| `pnpm db:migrate`           | Create/apply local migrations                  |
| `pnpm db:migrate:deploy`    | Apply migrations on hosted DB                  |
| `pnpm db:generate`          | Regenerate Prisma Client only                  |
| `pnpm db:seed`              | Seed demo data (fails if any model has 0 rows) |
| `pnpm db:studio`            | Prisma Studio                                  |

---

## Deploy (Vercel)

1. Set the same env vars in **Vercel → Environment Variables** (production `AUTH_URL` / `NEXT_PUBLIC_APP_URL`)
2. Set **both** `DATABASE_URL` and `DATABASE_ACCELERATE_URL`
3. Use **Node.js 24.x**
4. Push schema + seed against the hosted database, then deploy:

```bash
pnpm db:push
pnpm db:seed
```

---

## After pulling changes

```bash
pnpm install
pnpm db:push          # if prisma/schema.prisma changed
pnpm db:seed          # optional — refresh demo data
pnpm test             # optional sanity check
pnpm dev
```

Restart the dev server after schema or `.env` changes.

---

## Troubleshooting

| Problem                        | Fix                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| Wrong Node version             | Install Node `>=24.11.0`                                                                   |
| API 500 / Prisma errors        | Check both DB URLs, then `pnpm db:push && pnpm db:seed`                                    |
| Prisma client out of date      | `pnpm db:generate` or `pnpm db:push`                                                       |
| Auth session fails locally     | Confirm `AUTH_SECRET` + `AUTH_URL`; restart after `.env` changes                           |
| Emails never arrive            | Set Resend vars, or check the terminal for stubbed auth email logs                         |
| Signed out on protected pages  | Session cookie + `proxy.ts` route gates (see ARCHITECTURE)                                 |
| Hero search shows wrong filter | List filters are URL-driven (`q`, `location`); hard-refresh if an old tab kept stale Redux |

Architecture, feature map, and request flow: **[ARCHITECTURE.MD](./ARCHITECTURE.MD)**.
