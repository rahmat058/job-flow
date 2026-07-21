# PRD — JobFlow

Full name: Project Requirement Document

This file answers **what** you are building. It is the contract between you, the AI, and future you.

**Proposal coverage:** §§1–35, 40 (MVP scope summary), 44–46, Final Product Vision. Stack/phases/security live in Architecture / Phases / Rules.

---

## What to build

JobFlow is a modern full-stack job application tracking platform that helps job seekers organize, monitor, and improve their complete job search process.

Instead of spreadsheets, notes, bookmarks, and email, users maintain their entire recruitment pipeline from a single dashboard — track applications, manage companies and contacts, schedule interviews and follow-ups, store CV versions, analyze performance, and receive intelligent insights from application history.

**Goal:** a production-style SaaS that demonstrates modern full-stack development, relational database design, authentication, analytics, background workflow concepts, and practical AI integration.

**Product positioning:** a data-driven job search management platform combining application tracking, recruitment CRM, workflow automation, analytics, and carefully selected AI career insights — **not** a simple CRUD app or an AI chatbot wrapper.

**Product name:** JobFlow  
**Tagline:** An intelligent workspace for managing and analyzing your job search.  
(Alternatives considered: ApplyFlow, JobPilot, CareerFlow, HireTrack, ApplyBoard, JobJourney, CareerOS, JobQuest — **JobFlow** is locked.)

---

## Objectives

- Centralize all job applications in one platform
- Visualize the recruitment pipeline
- Reduce missed follow-ups and interview deadlines
- Track different CV and cover letter versions
- Measure job search performance using analytics
- Help users identify weaknesses in their application strategy
- Demonstrate a scalable SaaS-style architecture
- Provide optional AI-assisted job application tools

---

## Core problem

Job seekers lose context across tools, miss follow-ups and interview deadlines, cannot tell which sources or resumes convert, and have no structured way to analyze or improve their search strategy.

---

## Success criteria

- User can register/login and reach a private dashboard
- User can create, filter, and move applications through a Kanban pipeline with automatic status history
- User can manage companies, tasks, and interviews tied to applications
- Dashboard shows live KPIs plus recent activity / follow-ups
- Analytics show funnel, response/interview(/offer) rates, and source performance
- All data is user-isolated (server-side ownership checks)
- AI features (later phases) only consume structured platform data and never invent experience

---

## Target users

### Primary persona

**Job seekers** actively applying to multiple positions.

Examples: software developers, university graduates, career switchers, remote job seekers, freelancers seeking permanent roles, international applicants.

**Need:** one private workspace that unifies pipeline, CRM-lite contacts, resume versions, goals, calendar, and analytics — with optional AI that uses *their* data.

### Future personas (architecture may support later — not MVP)

- Career coaches
- University career centers
- Recruitment mentors
- Small recruitment teams

---

## Features by module

### 1. Authentication & user account

Private workspace per user.

**Auth features**

- Email/password authentication (**Credentials only** — no Google / GitHub OAuth)
- Secure sessions
- Email verification
- Forgot password workflow
- Profile management
- Account deletion
- User avatar
- Job search preferences
- Time zone settings

**User profile fields**

- Full name, professional title
- Current location, preferred locations
- Remote work preference
- Years of experience
- Primary technologies
- Target roles
- Expected salary range
- Preferred employment type

> MVP ships: register/login (credentials), email verification, protected dashboard via `proxy.ts`, profile basics. Forgot password + avatar + full preferences in Phase 1 polish / early Phase 2 — see Phases.md. **Do not add OAuth providers.**

### 2. Job application management (core)

Each application stores:

- Job title, company, job description, job URL, job source
- Location, remote status, employment type
- Salary min / max / currency
- Application date, closing date
- Priority, current status, personal notes

**Job sources (default + custom):** LinkedIn, Indeed, Glassdoor, company website, Wellfound, referral, recruiter, Facebook, other, and user-defined custom sources.

### 3. Application pipeline

**Default stages:** Wishlist → Preparing → Applied → Screening → Assessment → Interview → Final Interview → Offer → Accepted → Rejected → Withdrawn → Ghosted

- Custom pipeline stages allowed
- Drag-and-drop Kanban
- Stage changes automatically append to application history / timeline

### 4. Company management

Companies are stored independently from applications.

**Company fields:** name, logo, website, LinkedIn URL, industry, size, headquarters, description, careers page, notes

**Company details page shows:** company info, total / active / previous applications, company contacts, interview history, personal notes

### 5. Recruiter & contact management (CRM-lite)

**Contact fields:** full name, job title, company, email, phone, LinkedIn URL, contact type

**Contact types:** Recruiter, HR, Hiring Manager, Interviewer, Employee, Referral, Other

Multiple contacts can associate with one application.

### 6. Application activity timeline

Audit-style events, including:

- Application created, status changed, note added, email sent
- Recruiter contacted
- Interview scheduled / completed
- Assessment received / submitted
- Offer received / rejection received

### 7. Interview management

**Fields:** title, type, application, date, start/end time, timezone, meeting URL, location, interviewers, preparation notes, interview notes, result

**Types:** recruiter screening, HR, technical, coding, system design, behavioral, hiring manager, final

**Preparation checklist (per interview):** research company, review JD, prepare introduction, review CV, practice behavioral questions, prepare interviewer questions

### 8. Tasks & follow-ups

**Examples:** send recruiter follow-up, complete coding assessment, prepare system design, update CV, send thank-you email

**Fields:** title, description, due date, priority, status, related application, reminder date

**Statuses:** Pending, In Progress, Completed, Cancelled

Dashboard widget: Today’s Tasks; overdue clearly highlighted.

### 9. Smart follow-up tracking (rule-based, pre-AI)

Recommend actions such as:

- Applied 7 days ago with no response → suggest follow-up email
- Interview completed 2 days ago
- Recruiter contacted but no response for 5 days
- Assessment deadline approaching
- Offer deadline approaching

### 10. CV / resume version management

Resume library fields: name, version, target role, file, upload date, notes

Each application records which resume version was submitted (enables resume performance analytics).

### 11. Cover letter management

Create / edit / duplicate templates; assign to application; tag by job type; version history.

Example tags: Backend, Full Stack, Startup, Remote, FinTech

### 12. Job description snapshot

When creating an application, save a snapshot so JDs that disappear later remain available:

- Original job URL
- Job description
- Requirements
- Responsibilities
- Benefits

### 13. Skills & job requirement tracking

- Extract or manually record required skills on an application
- User maintains a personal skills profile
- Compare job requirements vs user skills → matched / missing counts and lists

### 14. Application dashboard

**KPI / stats:** total applications; applications this week / month; response rate; interview rate; offer rate; rejection rate; ghosting rate

**Sections:** application overview, pipeline chart, upcoming interviews, today’s tasks, follow-ups required, recent applications, recent activities

### 15. Advanced analytics

**Funnel example:** Applications → Responses → Screenings → Interviews → Offers

**Rates**

- Response rate = responses / applications × 100
- Interview rate = interviews / applications × 100
- Offer rate = offers / applications × 100

**Breakdowns:** source performance (applications / interviews / offers), resume performance, job role performance, location performance (country, city, remote, hybrid, on-site)

### 16. Job search goals

Examples: applications per week, recruiter contacts per week, networking contacts per week, interview preparation hours — with weekly progress (e.g. 7 / 10).

### 17. Calendar view

Events: interviews, application deadlines, assessment deadlines, follow-up dates, offer deadlines, tasks

Views: Month, Week, Agenda — selecting an event opens the related application.

### 18. Global search & advanced filtering

**Search across:** applications, companies, contacts, notes, job descriptions, skills

**Application filters:** status, priority, company, job source, date applied, location, remote type, employment type, salary range, skills, resume version — combinable. Saved views for frequent filter sets (e.g. Remote Backend Jobs, Waiting for Response, Need Follow-Up, Interview Pipeline, High Priority).

### 19. Notes system

Notes belong to application / company / contact / interview.

Support: Markdown, bullet lists, checklists, code blocks, links.

### 20. Notification center

Examples: interview tomorrow, assessment deadline, follow up with Company X, offer expires soon.

**Types:** Reminder, Interview, Deadline, Follow-up, System — mark as read.

### 21. Optional email integration

Detect recruitment-related emails (confirmation, interview invitation, recruiter message, assessment, offer, rejection). Suggest status changes; **user must confirm** before status updates.

### 22. AI features (supporting only)

1. **Job description analyzer** — paste JD → structured role / experience / required & preferred skills / employment; save on application
2. **Skill gap analyzer** — assistive match % + gaps + recommendation (not an objective hiring score)
3. **Resume tailoring assistant** — suggests improvements from *existing* resume/profile only; **never invent experience**
4. **Cover letter assistant** — draft from profile + JD + CV + company; editable; user reviews before use
5. **Interview preparation** — technical topics, behavioral / technical / company-research questions, questions to ask interviewer
6. **Job search insights** — natural-language recommendations from the user’s own history (sources, resumes, conversion)

### 23. Data export & import

**Export:** CSV and JSON for applications, companies, contacts, interviews

**Import:** CSV workflow — Upload → Map columns → Validate → Preview → Import (show validation errors before insert)

### 24. UX requirements

- Responsive desktop + mobile-friendly pages
- Light mode (design default) and dark mode
- Keyboard navigation, loading states, skeletons, empty states, error boundaries
- Toast notifications, confirmation dialogs
- Command menu (⌘K): Create Application, Search Company, Add Contact, Create Task, Open Analytics, etc.

Visual tokens: **Design.md** only.

---

## MVP vs later (summary)

Aligns with proposal §40–42 — authoritative checklists live in **Phases.md**.

| Slice | Includes |
| --- | --- |
| **MVP** | Auth (register/login credentials / verify email / protected dashboard), Applications CRUD + search/filter, Pipeline + Kanban + status history, Companies CRUD + history, Tasks (create/complete/due/overdue), Interviews (create/upcoming/notes), Dashboard KPIs + recent activity, Analytics funnel + response/interview rates + source performance |
| **Phase 2** | Resumes, cover letters, contacts CRM, calendar, saved views, CSV import/export, notifications, goals, advanced analytics, activity richness, JD snapshots, skills match, notes, global search/filters, smart follow-ups, ⌘K, UX polish |
| **Phase 3** | All AI modules + optional email classification (user-confirmed) |

### Explicit non-goals (v1)

- Native mobile apps
- Multi-tenant team workspaces as a sold product (future architecture only)
- Public / shared job board, employer tenants, or cross-user `JobListing` catalog
- Employer-facing applicant inbox (“apply” on JobFlow does **not** message an employer)
- Fully autonomous AI that auto-changes application status
- Generic chatbot disconnected from JobFlow entities
- Payment / multi-currency billing marketplace

### Ownership mental model (locked)

**JobFlow is a personal job-search tracker**, not a marketplace.

| Term in product | Meaning |
| --- | --- |
| Tenant | The individual **User** (one private workspace) |
| Company / Application | Records the user creates to track *their* search |
| Apply / Track | Save an opportunity into **my** pipeline |
| Monitor | Pipeline, tasks, interviews, follow-ups, analytics on **my** rows |

Intended loop: discover jobs **outside** JobFlow → **track** them in JobFlow → manage pipeline → monitor follow-ups. Marketing sample roles are illustrative only; they are not a live job index.

---

## Portfolio framing

### Positioning

> A data-driven job search management platform that combines application tracking, recruitment CRM, workflow automation, analytics, and intelligent career insights.

Build: Phase 1 tracking → Phase 2 analytics around real data → Phase 3 AI on structured data.

### CV description

**JobFlow — Full-Stack Job Application Tracking SaaS**

Developed a production-style job application tracking platform using Next.js, TypeScript, PostgreSQL, and Prisma ORM. Implemented a drag-and-drop recruitment pipeline, application activity tracking, company and recruiter CRM, interview scheduling, task management, resume version tracking, and job search analytics. Built secure user-specific data authorization and AI-assisted job description analysis, skill gap identification, and application performance insights.

### Suggested CV bullets

- Built a full-stack job application tracking SaaS using Next.js, TypeScript, PostgreSQL, and Prisma ORM
- Designed a relational data model for applications, companies, contacts, interviews, tasks, resume versions, and application activity history
- Developed an interactive Kanban recruitment pipeline with drag-and-drop status management and automatic application timeline tracking
- Implemented job search analytics including funnels, response rates, interview conversion, job source performance, and resume performance analysis
- Integrated AI-assisted job description extraction, skill gap analysis, interview preparation, and personalized job search insights
- Implemented secure authentication, server-side authorization, schema validation, and user-isolated database queries
- Built responsive dashboard, global search, advanced filtering, calendar, reminders, CSV import/export, and data visualization features
