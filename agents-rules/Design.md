# Design — JobFlow Design System

**Source of truth:** `assets/jobflow-design-system.png` (v1.0 • May 2026)

**Proposal coverage:** §35 UX visuals (tokens, chrome, component look). Behavioral UX list stays in PRD.md.

Lock this visual language before any UI implementation. Do not invent alternate themes, fonts, or component styles.

---

## Brand

- **Product:** JobFlow
- **Tagline:** Intelligent Job Tracking Platform
- **Primary brand color:** Teal (`#14856E`)
- **Look:** Clean, modern, professional SaaS dashboard — light surfaces, soft shadows, teal accents

---

## Color & theme

### Primary (Teal)

| Token               | Hex       | Usage                                   |
| ------------------- | --------- | --------------------------------------- |
| primary-700 / brand | `#14856E` | Primary buttons, active nav, brand CTAs |
| primary-400         | `#2DD4BF` | Accents, charts, hover accents          |
| primary-300         | `#5EEAD4` | Soft highlights                         |
| primary-200         | `#99F6E4` | Subtle fills                            |
| primary-100         | `#CCFBF1` | Soft fills, badges, icon wells          |

### Dashboard accents (chrome + charts)

From the JobFlow dashboard layout mock (teal / coral / tan trio used in KPI accents, logout, and Hiring Pipeline series):

| Token     | Hex       | Usage                                                           |
| --------- | --------- | --------------------------------------------------------------- |
| coral-600 | `#FF8B7E` | Logout CTA, Interviewed series, danger/action accents, KPI nums |
| coral-500 | `#FF9D92` | Soft hover on coral controls                                    |
| coral-100 | `#FFE8E4` | Soft coral fills (metric icon wells, coral pills)               |
| tan-500   | `#E9D8B4` | Applied series, edit-action wells, area-chart stroke            |
| tan-400   | `#F0E4C9` | Soft tan hover                                                  |
| tan-100   | `#F7F1E4` | Soft tan fills                                                  |

### Neutral (Slate)

| Token       | Hex       | Usage                        |
| ----------- | --------- | ---------------------------- |
| neutral-900 | `#0F172A` | Primary text, headings       |
| neutral-800 | `#1E293B` | Strong body text             |
| neutral-700 | `#334155` | Secondary text               |
| neutral-600 | `#475569` | Muted labels                 |
| neutral-500 | `#64748B` | Placeholder, icons default   |
| neutral-400 | `#94A3B8` | Disabled text                |
| neutral-300 | `#CBD5E1` | Borders strong               |
| neutral-200 | `#E2E8F0` | Default borders, dividers    |
| neutral-100 | `#F1F5F9` | Hover surfaces, table header |
| neutral-50  | `#F8FAFC` | Soft fills                   |

### Semantic

| Token   | Hex       | Usage                                        |
| ------- | --------- | -------------------------------------------- |
| success | `#22C55E` | Success alerts, Offer badge                  |
| info    | `#3B82F6` | Info alerts                                  |
| warning | `#F59E0B` | Warning alerts, Screening / On Hold badges   |
| error   | `#EF4444` | Error alerts, Danger buttons, Rejected badge |
| purple  | `#8B5CF6` | Interview badge / accents                    |
| pink    | `#EC4899` | Optional accent                              |

### Surfaces

- **Page / dashboard background:** `#F4F7F6` (`--background`)
- **Card / sidebar / header surface:** `#FFFFFF`
- **Border default:** `#E2E8F0`
- **Focus ring / focus border:** `#14856E`
- Light mode is the default UI in the design system. Dark mode is a UX requirement (see PRD) but must reuse the same semantic roles with inverted neutrals — do not invent a second unrelated palette.

---

## Fonts

Load via `next/font/google` in `app/layout.tsx` (do not use Inter):

```ts
import { Geist, Geist_Mono } from 'next/font/google'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
```

| Role      | Family         | CSS variable        | Usage                                          |
| --------- | -------------- | ------------------- | ---------------------------------------------- |
| Sans (UI) | **Geist**      | `--font-geist-sans` | All product UI text, headings, labels, buttons |
| Mono      | **Geist Mono** | `--font-geist-mono` | Code blocks, technical metadata, IDs           |

- Apply font variables on `<html>` (as in the Next.js starter layout)
- Body default: `font-sans` → Geist
- Code / mono surfaces: `font-mono` → Geist Mono
- Weights used for UI scale: 400 (regular), 600 (semibold), 700 (bold)
- Do not introduce Inter, system-ui stacks, or alternate display fonts for product chrome

---

## Icons

- **Package:** `lucide-react` (already in dependencies)
- Use Lucide icons for all product UI chrome: alerts, buttons (when icon+label), nav, table row actions, dismiss/close, empty states
- Default size in dense UI: `size-4` (16px); page/section accents may use `size-5`
- Prefer outline Lucide defaults; match text color via `currentColor` / parent text classes
- Do **not** use emoji, custom SVG kits, or alternate icon libraries (Heroicons, Font Awesome, etc.) unless explicitly approved
- Email templates may keep emoji header icons (email clients strip SVG) — that exception applies only under `lib/emails/`

---

## Typography

Type scale sizes stay below; **font family is Geist** (not Inter).

| Style      | Size / line-height | Weight | Usage                       |
| ---------- | ------------------ | ------ | --------------------------- |
| Display    | 32 / 40 px         | 700    | Big numbers, KPI highlights |
| H1         | 24 / 32 px         | 700    | Page titles                 |
| H2         | 20 / 28 px         | 600    | Section titles              |
| H3         | 16 / 24 px         | 600    | Sub-section titles          |
| Body Large | 14 / 22 px         | 400    | Paragraphs / content        |
| Body       | 13 / 20 px         | 400    | Default body text           |
| Small      | 12 / 16 px         | 400    | Helper text, captions       |
| X Small    | 11 / 14 px         | 600    | Metadata, labels            |

---

## Elevation (shadows)

Base color: `rgba(16, 24, 40, …)`

| Level   | Shadow                                 | Usage                      |
| ------- | -------------------------------------- | -------------------------- |
| none    | none                                   | Flat controls              |
| level-1 | `0px 1px 2px rgba(16, 24, 40, 0.04)`   | Inputs, subtle cards       |
| level-2 | `0px 4px 8px rgba(16, 24, 40, 0.06)`   | Default cards              |
| level-3 | `0px 12px 24px rgba(16, 24, 40, 0.08)` | Dropdowns, elevated panels |
| level-4 | `0px 20px 40px rgba(16, 24, 40, 0.10)` | Modals, strong overlays    |

---

## Border radius

Use **Tailwind’s default** `rounded-*` scale only. Do not add custom radius tokens that diverge from Tailwind defaults.

| Class          | Default value  | Typical JobFlow usage                |
| -------------- | -------------- | ------------------------------------ |
| `rounded-none` | 0              | Rare; flat edges if needed           |
| `rounded-sm`   | 0.125rem (2px) | Tiny chips                           |
| `rounded`      | 0.25rem (4px)  | Compact controls                     |
| `rounded-md`   | 0.375rem (6px) | Inputs, buttons, **cards** (default) |
| `rounded-lg`   | 0.5rem (8px)   | Inputs/buttons larger                |
| `rounded-xl`   | 0.75rem (12px) | Icon wells, small panels             |
| `rounded-2xl`  | 1rem (16px)    | Dialog shells                        |
| `rounded-3xl`  | 1.5rem (24px)  | Soft marketing / empty-state shells  |
| `rounded-full` | 9999px         | Badges, avatars, pills               |

**Defaults for this product**

- Inputs / buttons: `rounded-md` (or `rounded-lg` for larger controls)
- Cards: `rounded-md`
- Modals / confirmation dialogs: `rounded-2xl`
- Badges / status pills: `rounded-full`

---

## Components

**Rule: build UI primitives in-house.** Do **not** install or copy third-party component libraries (no shadcn/ui, Radix UI kits, Headless UI, MUI, Chakra, Ant Design, DaisyUI, etc.).

Implement JobFlow primitives under `components/ui/` with React + Tailwind only, styled to this design system.

### Required custom primitives

| Component                           | Notes                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| `Button`                            | Primary / Secondary / Cancel / Tertiary / Danger + Default · Hover · Pressed · Disabled |
| `Input` / `Textarea` / `Select`     | Focus teal ring; disabled state; optional leading icon                            |
| `Checkbox`                          | Accessible custom control (keyboard + `aria-*`)                                   |
| `Radio` / `RadioGroup`              | Same accessibility bar as checkbox                                                |
| `Badge`                             | Status pills (Applied, Screening, Interview, Offer, Rejected, On Hold, Withdrawn) |
| `Card`                              | Surface + shadow + `rounded-md`; support KPI / job variants                       |
| `Modal` / `Dialog`                  | Overlay + level-4 shadow + `rounded-2xl`; confirm / dismiss                       |
| `Alert`                             | Success / Info / Warning / Error banners with dismiss                             |
| `Table`                             | Header, rows, badges column, row actions, pagination                              |
| `Sidebar` / `NavItem`               | Default / Hover / Active / Disabled                                               |
| `Skeleton` / `EmptyState` / `Toast` | Loading, empty, and ephemeral feedback                                            |

Add more primitives only when a feature needs them (tabs, switch, dropdown, pagination). Keep each file focused; no premature mega-UI kit.

### Buttons

Categories: **Primary**, **Secondary**, **Cancel**, **Tertiary**, **Danger**

States required for each: Default · Hover · Pressed · Disabled

- **Primary:** filled `#14856E`, white text
- **Secondary:** white surface, teal border/text
- **Cancel:** soft red fill (`#FEF2F2`), error border/text (`#EF4444`) — dismiss / leave without saving
- **Tertiary:** ghost / no border, muted text
- **Danger:** filled `#EF4444`, white text

### Badges (application status)

| Status    | Color direction          |
| --------- | ------------------------ |
| Applied   | Teal                     |
| Screening | Amber / warning          |
| Interview | Purple                   |
| Offer     | Green / success          |
| Rejected  | Red / error              |
| On Hold   | Soft gold / warning tint |
| Withdrawn | Gray / neutral           |

Use soft tint backgrounds + matching text; `rounded-full`.

### Inputs

- Default: white fill, neutral-200 border, `rounded-md` (or `rounded-lg`)
- Focus: teal border + focus ring
- Disabled: neutral-100 fill, muted text
- With icon: leading search icon for global search

### Checkbox & radio

- Custom-styled controls using native `<input type="checkbox|radio">` visually hidden or styled via Tailwind peer/has patterns — still keyboard-focusable and labeled
- Checked/active fill uses primary teal; focus ring matches inputs
- Support disabled + indeterminate (checkbox) if needed

### Navigation (sidebar)

Items (reference IA): Dashboard, Applications, Pipeline, Jobs, Companies, Contacts, Tasks, Calendar, Analytics, Reports, Settings

| State    | Treatment                                                           |
| -------- | ------------------------------------------------------------------- |
| Default  | Neutral icon + label                                                |
| Hover    | Subtle neutral-100 background                                       |
| Active   | **Solid** `primary-700` fill + **white** text/icon (dashboard mock) |
| Disabled | Lower opacity                                                       |

Logout control (sidebar footer): filled `coral-600`, white text/icon, `rounded-lg`, full width.

### Marketing site header

- **Floating pill chrome** (not full-bleed): sticky inset bar with side padding, white/`bg-surface` shell, soft `shadow-level-3`, `rounded-full` when closed (`rounded-3xl` when mobile menu expands)
- Logo left · nav center · Sign in + Get started right; no nested nav pill inside the float

### Dashboard app header

- **Floating card chrome** inside the main column: sticky inset bar (`px/pt` padding), white surface, `rounded-md`, `shadow-level-1` (matches KPI/table cards — not marketing `rounded-full`)
- Account control opens a dropdown: Profile · Settings · Log out
- Do not reuse marketing pill radius on app chrome

### Cards

- White surface, level-1/2 shadow, `rounded-md`
- Title + short body + optional text CTA (“View Details”)
- Job cards may show logo, title, company, employment badge, location, relative time
- Metric/KPI cards use Display typography for big numbers

### Modal

- Backdrop dim + centered panel, level-4 elevation, `rounded-2xl`
- Title, body, primary/secondary actions; Esc and backdrop dismiss where appropriate
- Use for confirmations (delete, status changes) and focused forms

### Tables

- Light borders (`neutral-200`), header on `neutral-50`/`neutral-100`
- Status via badges; row actions: View / Edit / Delete icons
- Pagination footer

### Charts

Charts may use an approved chart library later (see Architecture.md). Do **not** pull chart UI chrome from a component kit — wrap chart canvases in custom `Card` / legend markup.

- **Hiring Pipeline:** stacked/grouped bars (Applied, Interviewed, Hired)
- **Profile / trend:** line chart with point tooltip
- Colors from primary + semantic palette; keep axes/labels Small / X Small

### Alerts

Full-width banners with icon + message + dismiss (`lucide-react`):

| Type    | Lucide icon     | Example copy                                  |
| ------- | --------------- | --------------------------------------------- |
| Success | `CheckCircle2`  | Your application has been saved successfully. |
| Info    | `Info`          | Interview scheduled for tomorrow at 10:00 AM. |
| Warning | `TriangleAlert` | Assessment deadline is approaching.           |
| Error   | `CircleAlert`   | Something went wrong. Please try again.       |
| Dismiss | `X`             | Close control on banner                       |

---

## Layout patterns (from dashboard mock)

- Left sidebar + top header (search + notifications + user profile)
- KPI metric row (Applications, Active, Interviews, Offers, Companies) — coral numbers, soft coral icon wells
- Main grid: Hiring Pipeline grouped bar + trend/area chart side-by-side, then recent tables
- Content on `--background` (`#F4F7F6`); white cards (`rounded-md`) as primary containers
- Chart series: Applied = `tan-500`, Interviewed = `coral-600`, Hired/active = `primary-700`
- Table row actions: soft teal (view), soft tan (edit), soft coral (delete) icon wells

---

## UX polish (visual behavior)

Implement with this system, not as a separate aesthetic:

- Loading skeletons using neutral fills
- Empty states with calm illustration-free layout and one CTA
- Toast notifications aligned to semantic colors
- Confirmation dialogs use level-4 elevation and `rounded-2xl`
- Responsive desktop-first; keep sidebar collapsing cleanly on smaller breakpoints

---

## AI rules for UI work

1. Read this file before creating any page or component.
2. **Build custom UI components** (`Button`, `Input`, `Checkbox`, `Radio`, `Badge`, `Card`, `Modal`, etc.) under `components/ui/` — React + Tailwind + Design.md tokens only.
3. **Never** install or scaffold third-party UI kits (shadcn, Radix primitives kits, Headless UI, MUI, Chakra, Ant, DaisyUI, etc.) for these controls.
4. Never introduce purple-on-white “AI default” themes, cream/serif stacks, or unrelated accent systems.
5. Match dashboard mock hierarchy: teal primary, coral + tan chart accents, soft `#F4F7F6` chrome — with **Geist / Geist Mono** fonts and **Tailwind default** `rounded-*` radii.
