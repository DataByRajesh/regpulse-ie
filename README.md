# RegPulse IE

RegPulse IE is a DORA-oriented operational resilience, control evidence and remediation platform for Irish and European FinTech teams. It is a private portfolio demonstration.

**Disclaimer:** RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.

## Problem

Operational resilience teams need a clear way to connect regulatory obligations, internal controls, evidence expectations and review outcomes without implying a misleading compliance percentage.

## Users

Seeded roles include Operational Resilience Analyst, Technology Risk Manager, Control Owner, Compliance Operations Analyst and Internal Reviewer.

## Sprint 1 Capabilities

- Dashboard with live metrics from deterministic SQLite seed data.
- DORA obligation library with filters and detail pages.
- Internal control register with filters and detail pages.
- Linked obligation-control mappings, evidence requirements, assessments and audit previews.
- Professional placeholders for evidence, assessments, gaps, incidents, third parties, reports and settings.

## Workflow

1. Browse `/dashboard` for readiness indicators.
2. Filter `/obligations` by domain, priority, status, owner or linked state.
3. Open an obligation to review simplified interpretation and linked controls.
4. Filter `/controls` by owner, type, operation, frequency, status or effectiveness.
5. Open a control to review design, linked obligations, evidence requirements and assessment state.

## Stack

Next.js App Router, TypeScript strict mode, Tailwind CSS, Prisma, SQLite, Zod, Vitest, Playwright and Recharts.

## Setup

```bash
pnpm install
pnpm db:generate
pnpm demo:reset
pnpm dev
```

## Database Commands

```bash
pnpm db:seed
pnpm db:reset
pnpm demo:reset
```

`demo:reset` resets only the project SQLite database and reseeds deterministic data.

## Tests

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Engineering Decisions

- Server Components query Prisma through `src/lib/queries.ts`; client filter components receive only serialisable options.
- Query parameters are validated with Zod and empty strings are stripped before enum validation.
- Display dates use `Europe/Dublin` consistently.
- Readiness language uses states such as Not assessed, Action required, Partially ready and Ready for review.

## Current Limitations

No authentication, no complete DORA coverage, no legal advice, no certification claims, no real PII, SQLite local demo storage only, and Sprint 1 workflows are read-only. Evidence, gaps, incidents and third-party workflows are deferred.

## Future Sprints

Future work may add authentication, evidence upload and review, gap remediation, incident intake, third-party inventory, reporting exports and role-based permissions.