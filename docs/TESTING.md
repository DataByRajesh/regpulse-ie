# Testing

Vitest covers filters, dashboard metrics, evidence rules, assessment rules, gap/remediation rules, ICT incident rules, third-party risk rules, RBAC, rate limiting and Sprint 4 report export formatting.

Playwright covers authenticated dashboard access, evidence rejection/resubmission/approval, control-detail integration, assessment submission/approval, queue filters, Sprint 3 gap/incident/third-party journeys and Sprint 4 report exports.

Run:

```bash
pnpm demo:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Local/Cloud Phase 1 Testing Matrix

Local Phase 1 requires Docker PostgreSQL startup, committed migrations, deterministic seed/reset, lint, typecheck, unit tests, E2E tests and build. E2E uses the isolated `regpulse_ie_test` database through `.env.test.example`.

Fresh-clone local gate completed outside OneDrive on `C:\Users\rajan\github\regpulse-ie` with install, Prisma generate/validate, PostgreSQL startup, migrations, deterministic reset, lint, typecheck, Vitest, Playwright and build.

Cloud Phase 1 requires separate Preview/Production databases, migration verification, synthetic seed checks, deployment smoke tests, no-secret deployment upload controls and public demo reset restrictions. On 2026-07-13, Preview and Production migrations applied `0001_init`, seed counts were verified, cloud reset attempts were refused, production smoke tests passed, and Vercel deployment inspections reported both targets `Ready`.

## Phase 2 Coverage

Vitest covers role mapping, RBAC permission checks and mutation rate limiting. Playwright signs in through the Phase 2 identity page before each journey and switches to an Independent Reviewer for evidence and assessment approvals where review independence is required.

Local Phase 2 verification includes Prisma migration `0002_phase2_hardening`, deterministic seed/reset, lint, typecheck, Vitest, Playwright and production build. Cloud Phase 2 additionally verifies managed storage, scoped session secrets, Preview/Production migration deployment, authenticated smoke tests and reset restrictions.

## Sprint 4 Coverage

Sprint 4 adds report export unit tests, authenticated report-pack E2E coverage and a GitHub Actions quality gate that runs install, Prisma generate/migrate, deterministic reset, lint, typecheck, Vitest, Playwright and production build against PostgreSQL.
