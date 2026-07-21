# Phases — JobFlow

Break the project into shippable slices. Complete one phase before starting the next. Do not touch later-phase modules until the current phase’s **Done when** criteria are met.

**Proposal coverage:** §§40–42 + Final Product Vision delivery strategy.

**Product strategy:** Phase 1 = excellent tracking → Phase 2 = analytics & productivity around real data → Phase 3 = AI that consumes structured data.

---

## Phase 1: MVP — Job tracking foundation

### 1.1 Authentication

- [x] Register / login (**Credentials only** — email + password)
- [x] Email verification + welcome email (Resend templates)
- [x] Forgot / reset password emails
- [x] Protected dashboard shell (sidebar + header per Design.md) via `proxy.ts`
- [x] Secure JWT session (Auth.js)

**Done when:** user can register, verify email, sign in with credentials, and land on a private dashboard chrome.

**Out of scope forever for JobFlow auth:** Google OAuth, GitHub OAuth, or any social provider.

### 1.2 Applications + pipeline

- [x] Application CRUD
- [x] Search + filter
- [x] Default pipeline statuses / stages
- [x] Kanban board with drag-and-drop _(plus stage column add/rename/delete/reorder + hide closed)_
- [x] Automatic status history on stage change
- [x] Custom pipeline stages

**Done when:** user can create an application and move it across stages with timeline recorded.

### 1.3 Companies

- [x] Company CRUD
- [x] Link applications to companies
- [x] Company detail shows related applications

**Done when:** companies exist independently and appear correctly on applications.

### 1.4 Tasks

- [x] Create / complete tasks
- [x] Due dates + overdue highlighting
- [x] Dashboard “Today’s tasks” widget

**Done when:** overdue and due-today tasks surface on the dashboard.

### 1.5 Interviews

- [x] Create interview on an application
- [x] Upcoming interviews list
- [x] Interview notes

**Done when:** user can schedule an interview and see it on the dashboard.

### 1.6 Dashboard + MVP analytics

- [x] KPI cards: total applications, active, interviews, offers
- [x] Recent activities / recent applications
- [x] Pipeline chart
- [x] Funnel + response rate + interview rate + source performance _(conversion funnel chart; source table with apps/interviews/offers + rates)_

**Done when:** dashboard shows real aggregated data from seeded or user-created records.

**Phase 1 complete when:** all 1.1–1.6 done criteria pass. This is already a strong portfolio MVP.

---

## Phase 2: Productivity, CRM, and deeper analytics

Do not start until Phase 1 is complete.

- [x] Resume version management + link resume to application _(library + versions text/URL; picker on application form/detail)_
- [x] Cover letter management (templates, tags, versions) _(library + tags + versions; picker on application form/detail)_
- [x] Contacts CRM + application contact links _(CRUD + company link + link/unlink on application detail)_
- [x] Company detail: contacts + interview history (full company dashboard)
- [x] Calendar (month / week / agenda) _(interviews, tasks, closing deadlines, reminders)_
- [x] Saved views _(save/apply/delete filter presets on Applications — full filter set)_
- [x] CSV import (upload → map → validate → preview → import)
- [x] CSV / JSON export _(applications, companies, contacts, interviews)_
- [x] Notifications center (reminder / interview / deadline / follow-up / system) _(`/notifications` + mark read; rule-based generation on dashboard load)_
- [x] Job search goals + weekly progress _(CRUD + live progress for application/contact metrics)_
- [x] Advanced analytics (offer rate + resume / role / location / remote; rejection / ghost rates; source conversion)
- [x] Dashboard extras: week/month counts, follow-ups required, full rate KPIs
- [x] Rich activity timeline event types (see PRD module 6) _(typed events + icons on application detail; notes/interviews/contacts/offer/rejection/assessment logged)_
- [x] Job description snapshot on application create _(JD + requirements/responsibilities/benefits on create/edit/detail)_
- [x] Skills profile + job skill match UI _(`/skills` profile + match panel on application detail)_
- [x] Interview preparation checklist UI _(schema + interview form/detail already)_
- [x] Markdown notes on application / company / contact / interview _(entity notes with lightweight markdown renderer)_
- [x] Global search + advanced combined filters _(header + ⌘K + `/search`; applications filters: stage/priority/company/source/remote/employment/location/dates/salary/skill/resume + saved views)_
- [x] Rule-based smart follow-up recommendations (7-day / interview / recruiter / deadlines)
- [x] ⌘K command menu
- [x] Full profile preferences (timezone, target roles, salary, avatar, account deletion) _(profile career prefs + avatar URL + soft-delete; timezone/date/time on `/settings`)_

**Done when:** a power user can run their full weekly job-search workflow (docs, contacts, calendar, goals, import/export) without AI.

---

## Phase 3: Intelligent features

Add AI only after the main data model is stable (Phases 1–2).

- [ ] Job description extraction (structured save on application)
- [ ] Skill gap analysis (assistive recommendation, not “hiring score”)
- [ ] CV recommendations from existing resume text only
- [ ] Cover letter drafts (editable; user reviews)
- [ ] Interview preparation packs
- [ ] Job search insights from the user’s history
- [ ] Optional email classification with **user confirmation** before status changes
- [ ] Rate limits + Zod validation on AI I/O

**Done when:** each AI tool reads JobFlow entities and writes only validated, user-approved structured results.

---

## What not to touch early

| Until…              | Do not…                                                |
| ------------------- | ------------------------------------------------------ |
| Phase 1 done        | Build resume library, calendar, CSV, notifications, AI |
| Phase 2 data stable | Add AI SDK flows or email ingestion                    |
| Explicit approval   | Add new dependencies or third-party UI component kits  |
| Design.md read      | Invent colors, fonts, or dashboard chrome              |

---

## Suggested implementation order inside a phase

1. Prisma model + migration
2. Zod schema + server actions + ownership checks
3. UI route + components per Design.md
4. Wire dashboard/analytics widgets
5. Update Memory.md (completed item + decisions)
