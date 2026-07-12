# RegPulse IE

RegPulse IE is a DORA-oriented operational resilience, control evidence and remediation platform for Irish and European FinTech teams. It is a private portfolio demonstration.

**Disclaimer:** RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.

## Sprint 2 Capabilities

Sprint 2 turns the read-only Sprint 1 register into an operational demo workflow:

- Evidence requests from controls and the evidence queue.
- Evidence ownership, due dates, due-soon, overdue and expired states.
- Versioned metadata evidence submissions with rejection feedback and resubmission.
- Independent evidence approval.
- Control assessments with approved-evidence linking, effectiveness ratings, findings, submission and approval.
- Audit timelines for evidence and assessments.
- Dashboard and control-detail integration.

## Stack

Next.js App Router, TypeScript strict mode, Tailwind CSS, Prisma, SQLite, Zod, Vitest, Playwright and Recharts.

## Setup

```bash
pnpm install
pnpm db:generate
pnpm demo:reset
pnpm dev
```

## Quality Gate

```bash
pnpm demo:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Demo Workflow

1. Open a control.
2. Create an evidence request and assign an owner.
3. Submit evidence metadata.
4. Start review, reject with feedback, resubmit and approve independently.
5. Start a control assessment.
6. Link approved evidence, record effectiveness ratings and findings.
7. Submit and approve the assessment as a different reviewer.
8. Inspect audit history.

## Limitations

No authentication, no real file uploads, no cloud storage, no notifications, no gap/remediation workflow, synthetic data only, local SQLite only, and simplified DORA-oriented interpretation only.

## Sprint 3

Sprint 3 adds compliance gaps, remediation actions, closure evidence, independent review, accepted risk, ICT incidents, ICT third-party services, dashboard integration and deterministic seed scenarios. See docs/SPRINT_3_SCOPE.md and the workflow docs for details.

## Local PostgreSQL Phase 1

Phase 1 migrates the local runtime from SQLite to PostgreSQL using Docker Compose. Use pnpm db:local:start, pnpm db:migrate, pnpm demo:reset, and pnpm dev. See docs/LOCAL_POSTGRES.md and docs/CLOUD_PHASE_1_DEPLOYMENT.md.
