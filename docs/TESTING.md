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
