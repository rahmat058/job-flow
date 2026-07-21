# Rules — JobFlow

This file sets boundaries for the AI — what to use, what to avoid, and how to behave.

**Proposal coverage:** §§38–39 (security checklist, testing strategy) plus AI product constraints from §§27–32 / 42.

---

## Use

### Stack & patterns

- Next.js App Router, TypeScript, Tailwind CSS
- **Custom UI components only** — build Button, Input, Checkbox, Radio, Badge, Card, Modal, Alert, Table, etc. in `components/ui/` per **Design.md** (no shadcn / Radix kits / MUI / Chakra / Ant / Headless UI)
- **Auth.js Credentials only** — never add Google, GitHub, or other OAuth providers
- **Icons:** `lucide-react` only for product UI (see Design.md)
- Prisma Accelerate runtime (`DATABASE_ACCELERATE_URL`) + direct `DATABASE_URL` for CLI
- Next.js 16 **`proxy.ts`** for API guards + auth gates (not `middleware.ts`)
- Resend + React Email templates under `lib/emails/`
- Server Components by default; `'use client'` only for interactivity (forms DnD, charts that need client, dialogs, command menu)
- Zod schemas shared between client and server
- React Hook Form + Zod resolvers for **all** forms (shared schemas in `schemas/`)
- Redux Toolkit (`store/`) for client global UI state — toasts, auth flash messages, mobile nav (session stays Auth.js)
- Prisma for all database access (through lib / actions — not ad-hoc from random files)
- dnd-kit for Kanban; Recharts for analytics charts
- Auth.js for authentication
- `cn()` / established utility patterns already in the repo once scaffolding exists

### Product behavior

- Always enforce `userId` ownership on server for every resource
- Record status history when pipeline stage changes
- Prefer relational fields over JSON blobs for application state
- AI outputs are assistive drafts — user reviews before apply/export
- AI must only suggest from existing resume/profile data — **never invent experience or employers**
- AI must not auto-change application status without explicit user confirmation
- Follow **Phases.md** — finish the current phase’s done criteria before starting the next
- Follow **Design.md** for all UI (colors, Geist type scale, shadows, Tailwind `rounded-*`, component states)

### Code style

- Match existing naming, folder layout, and import patterns from **Architecture.md**
- Smallest correct change that ships the requested feature
- Clear empty/loading/error states for dashboard surfaces
- Fail loudly in development; user-friendly toasts/alerts in production UI

### Testing (when writing tests)

**Unit**

- Conversion / rate calculations (response, interview, offer)
- Follow-up recommendation rules
- Job goal calculations
- Skill matching logic
- Application status rules

**Integration**

- Application creation
- Application status update
- Company relationship
- Task completion
- Interview creation

**End-to-end flow**

```
Register → Login → Create Company → Create Application
  → Move Application to Interview → Create Interview → View Analytics
```

**Tools:** Vitest + React Testing Library (add E2E runner when core flows stabilize)

---

## Avoid

- Third-party UI component libraries or scaffolds (no shadcn/ui, Radix UI component kits, Headless UI, MUI, Chakra, Ant, DaisyUI) — build primitives in-house with React + Tailwind
- OAuth providers (Google, GitHub, etc.) — Credentials email/password only
- Storing entire application documents as unstructured JSON
- Auto-updating pipeline status from email/AI without user confirm
- Shipping Phase 3 AI before MVP + Phase 2 data model are solid
- Purple-on-white / cream-serif / generic “AI landing” aesthetics contrary to Design.md
- Inventing fonts other than Geist / Geist Mono for product UI
- Icon libraries other than `lucide-react` (or emoji for product UI chrome)
- Custom border-radius tokens that diverge from Tailwind default `rounded-*`
- Refactoring unrelated files “while here”
- Committing secrets, skipping ownership checks, or putting API keys in client bundles

> **Exception (2026-07-14):** Redux Toolkit is **explicitly approved** for JobFlow client global UI state (`store/`). Server session stays in Auth.js. Prefer React Hook Form + Zod for all forms.
---

## AI boundaries

1. Read **PRD.md**, **Architecture.md**, **Design.md**, and **Phases.md** before implementing features
2. Never commit unless the user explicitly asks
3. Never add dependencies without explicit approval
4. Never install packages “just in case”
5. Match conventions before introducing new abstractions
6. Minimize diff size — smallest correct change wins
7. Do not expand scope beyond the active phase in **Phases.md**
8. Update **Memory.md** when a phase/feature/decision completes (once coding has started)
9. For UI work: tokens and components must match the JobFlow design system screenshot / Design.md
10. For AI features: validate inputs and structured outputs before DB writes; rate-limit AI routes

---

## Security checklist (non-negotiable)

- [ ] Server-side authorization
- [ ] Input validation (Zod)
- [ ] Secure sessions + protected routes
- [ ] File upload validation + size limits
- [ ] Rate limits on AI and sensitive APIs
- [ ] Env-only secrets
