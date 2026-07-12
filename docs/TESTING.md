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
