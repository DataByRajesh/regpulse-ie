# RegPulse IE

RegPulse IE is a DORA-oriented operational resilience, control evidence and remediation portfolio application for Irish and European FinTech teams. It is a synthetic demo, not legal advice and not a compliance certification tool.

## Final Scope

The completed build covers the full project journey:

- Sprint 1: obligation library, control register, deterministic dashboard and read-only navigation.
- Sprint 2: evidence requests, submissions, independent review, control assessments and audit history.
- Sprint 3: compliance gaps, remediation actions, accepted risk, ICT incidents and third-party provider/service risk.
- Sprint 4: management report pack, CSV/JSON/Markdown exports, CI quality gate, final documentation and release packaging.
- Cloud Phase 1: PostgreSQL runtime, Prisma migrations, Vercel Preview and Production deployment.
- Cloud Phase 2: portfolio-safe identity, RBAC, guarded reset, mutation rate limiting and Vercel Blob-backed evidence files.

## Stack

Next.js App Router, TypeScript strict mode, Tailwind CSS, Prisma, PostgreSQL, Vercel Blob, Vitest, Playwright, ESLint and GitHub Actions.

## Local Setup

```powershell
pnpm install --frozen-lockfile
pnpm db:local:start
pnpm exec prisma generate
pnpm exec prisma migrate deploy
pnpm demo:reset
pnpm dev
```

The app runs at `http://127.0.0.1:3000`. The deterministic demo users are available on `/login`.

## Quality Gate

Run the full local gate before merging release work:

```powershell
pnpm demo:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

GitHub Actions runs the same install, Prisma, reset, lint, typecheck, Vitest, Playwright and production build path against a PostgreSQL service.

## Deployment

Production is deployed on Vercel with a dedicated RegPulse project, PostgreSQL database environment variables and private Blob storage for evidence files. Anonymous destructive reset is blocked outside local/test environments with `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`.

## Documentation

Key docs live in `docs/`:

- `LOCAL_POSTGRES.md`
- `CLOUD_PHASE_1_DEPLOYMENT.md`
- `CLOUD_PHASE_2_HARDENING.md`
- `SPRINT_3_SCOPE.md`
- `SPRINT_4_PORTFOLIO_PACKAGING.md`
- `FINAL_RELEASE_CHECKLIST.md`
- workflow docs for evidence, assessments, gaps, ICT incidents and third parties

## Limitations

RegPulse IE uses synthetic data and simplified DORA-oriented interpretations. It does not provide legal advice, regulatory certification, production SSO, notifications, background jobs or a real regulated institution operating model.
