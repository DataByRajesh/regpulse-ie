# Final Release Checklist

## Completed

- Sprint 1 obligation and control foundation.
- Sprint 2 evidence, assessment and audit workflow.
- Sprint 3 resilience and risk workflow for gaps, accepted risk, ICT incidents and third parties.
- Cloud Phase 1 PostgreSQL and Vercel deployment.
- Cloud Phase 2 identity, RBAC, guarded reset, mutation rate limiting and Blob-backed evidence storage.
- Sprint 4 management reports, export packaging, CI and documentation refresh.

## Required Quality Gate

- `pnpm demo:reset`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm test:e2e`
- `pnpm build`

## Release Evidence

- Production deployment must be `READY` on Vercel.
- Production `/login` must render the Phase 2 identity selector.
- Production `/reports` must render the Sprint 4 report pack for an authenticated user.
- Error logs should be checked after deployment.
- Final release tag should be pushed after the Sprint 4 merge.

## Limitations

The application remains a portfolio demonstration with synthetic data, simplified regulatory interpretation and no claim of legal advice or compliance certification.
