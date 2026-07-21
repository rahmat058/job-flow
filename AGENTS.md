<!-- BEGIN:nextjs-agent-rules -->

# JobFlow — Agent rules (read in this order)

Before vibe coding, maintain and follow these files **serially**. Later files assume earlier ones are locked.

| # | File | Purpose | Status lock |
| --- | --- | --- | --- |
| 1 | [agents-rules/PRD.md](agents-rules/PRD.md) | **What** to build — product scope, users, modules, MVP / later, non-goals, portfolio copy | Lock product scope first |
| 2 | [agents-rules/Architecture.md](agents-rules/Architecture.md) | **How** it is built — stack, app flow, folders, Prisma, analytics formulas, security | Lock structure and stack second |
| 3 | [agents-rules/Rules.md](agents-rules/Rules.md) | AI behavior — use / avoid / security / testing boundaries | Lock AI behavior third |
| 4 | [agents-rules/Phases.md](agents-rules/Phases.md) | Delivery order — Phase 1 MVP → Phase 2 → Phase 3 AI | Lock delivery order fourth |
| 5 | [agents-rules/Design.md](agents-rules/Design.md) | Visual system — colors, Geist fonts, shadows, custom components (screenshot) | Lock visuals before any UI prompts |
| 6 | [agents-rules/Memory.md](agents-rules/Memory.md) | Working notebook — completed work, current task, decisions | Start / update when first line of code is written |

## Serial checklist for agents

1. Read **PRD.md** — confirm feature is in scope for the active phase  
2. Read **Architecture.md** — place code in the correct layer/folder/stack  
3. Read **Rules.md** — obey use/avoid and AI boundaries  
4. Read **Phases.md** — implement only the current phase slice  
5. Read **Design.md** — before any UI (required)  
6. Update **Memory.md** — after finishing a slice or making a lasting decision  

## Proposal → agent-rules coverage map

Source: [`jobflow-proposal.md`](jobflow-proposal.md)

| Proposal section | Lands in |
| --- | --- |
| §1 Overview, §2 Objectives, §3 Users | PRD.md |
| §4 Auth & profile | PRD.md (+ Phases 1.1 / Phase 2 polish) |
| §5–11 Applications, pipeline, companies, contacts, timeline, interviews, tasks | PRD.md |
| §12 Smart follow-ups | PRD.md + Phases.md Phase 2 |
| §13–16 Resumes, cover letters, JD snapshot, skills | PRD.md + Phases.md Phase 2 |
| §17–18 Dashboard & analytics (+ rate formulas) | PRD.md + Architecture.md formulas + Phases.md |
| §19–25 Goals, calendar, search, filters, saved views, notes, notifications | PRD.md + Phases.md Phase 2 |
| §26 Email integration | PRD.md + Phases.md Phase 3 |
| §27–32 AI features | PRD.md + Rules.md constraints + Phases.md Phase 3 |
| §33–34 Export / import | PRD.md + Phases.md Phase 2 |
| §35 UX requirements | PRD.md (behavior) + Design.md (visuals) |
| §36 Tech stack | Architecture.md + Rules.md |
| §37 Prisma models | Architecture.md |
| §38 Security | Architecture.md + Rules.md |
| §39 Testing | Rules.md |
| §40–42 MVP / Phase 2 / Phase 3 | Phases.md (+ PRD summary table) |
| §43 Project structure | Architecture.md |
| §44–46 Name, CV description, bullets | PRD.md + Memory.md decisions |
| Final Product Vision | PRD.md + Phases.md |
| Design system screenshot | Design.md + `agents-rules/assets/jobflow-design-system.png` |

## Source materials

- Product proposal: `jobflow-proposal.md`
- Design system image: `agents-rules/assets/jobflow-design-system.png`

## Recommended creation order (same serial)

1. PRD.md — lock the product scope  
2. Architecture.md — lock structure and stack  
3. Rules.md — lock AI behavior  
4. Phases.md — lock delivery order  
5. Design.md — lock visuals before UI prompts  
6. Memory.md — start when the first line of code is written  

<!-- END:nextjs-agent-rules -->
