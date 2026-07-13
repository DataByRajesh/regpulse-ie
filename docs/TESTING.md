# Testing

Vitest covers evidence transitions, invalid transitions, due-soon and overdue boundaries, expiry, versioning, review independence, assessment transitions, evidence sufficiency, result calculation, approval independence, filters and dashboard metrics.

Playwright covers dashboard Sprint 2 metrics, evidence rejection/resubmission/approval, control-detail integration, assessment submission/approval and queue filters.

Run:

```bash
pnpm demo:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Sprint 3 Coverage

Vitest covers gap transitions, remediation readiness, closure evidence, independent review, accepted risk, incident transitions and closure readiness, and third-party review, contract, exit-plan and internal risk indicators. Playwright adds Sprint 3 journeys for gap closure review, incident detail, third-party exit-plan risk and dashboard metrics.

## Local/Cloud Phase 1 Testing Matrix

Local Phase 1 requires Docker PostgreSQL startup, committed migrations, deterministic seed/reset, lint, typecheck, unit tests, E2E tests and build. E2E uses the isolated `regpulse_ie_test` database through `.env.test.example`.

Fresh-clone local gate completed outside OneDrive on `C:\Users\rajan\github\regpulse-ie`:

- `pnpm install --frozen-lockfile`
- `pnpm exec prisma generate`
- `pnpm exec prisma validate`
- `pnpm db:local:start`
- `pnpm exec prisma migrate deploy`
- `pnpm demo:reset`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test` (28 tests)
- `pnpm test:e2e` (9 tests)
- `pnpm build`

Cloud Phase 1 requires separate Preview/Production databases, migration verification, synthetic seed checks, deployment smoke tests, no-secret deployment upload controls and public demo reset restrictions. On 2026-07-13, Preview and Production migrations applied `0001_init`, seed counts were verified, cloud reset attempts were refused, production smoke tests passed, and Vercel deployment inspections reported both targets `Ready`.
## Phase 2 Coverage

Vitest covers role mapping, RBAC permission checks and mutation rate limiting. Playwright signs in through the Phase 2 identity page before each journey and switches to an Independent Reviewer for evidence and assessment approvals where review independence is required.

Local Phase 2 verification includes Prisma migration `0002_phase2_hardening`, deterministic seed/reset, lint, typecheck, Vitest, Playwright and production build. Cloud Phase 2 must additionally verify managed storage, scoped session secrets, Preview/Production migration deployment, authenticated smoke tests and reset restrictions.