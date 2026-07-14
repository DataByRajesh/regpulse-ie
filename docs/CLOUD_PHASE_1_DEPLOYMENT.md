# Cloud Phase 1 Deployment

Cloud Phase 1 uses a dedicated Vercel project named `regpulse-ie` with isolated Preview and Production Neon PostgreSQL databases.

## Provisioned Resources

- Vercel team: `rajs-projects-6830d68b` (`team_eYfFWCwi1Hh0FJoPORmr6pcb`)
- Vercel project: `regpulse-ie` (`prj_9SXT4HuiGvpwwFrxNnGGVApFU5CX`)
- Preview database: `regpulse-ie-preview-postgres` (`store_1aDZiwAU5s2Y1tBb`), connected to Preview only
- Production database: `regpulse-ie-production-postgres` (`store_yWnOjkB0S7OWYRDy`), connected to Production only
- Preview deployment: `https://regpulse-qidw833yr-rajs-projects-6830d68b.vercel.app`
- Production deployment: `https://regpulse-ie.vercel.app`

## Required Separation

- Local, Preview and Production use separate databases.
- Preview and Production use separate scoped Vercel environment variables.
- PayGuard IE resources are not reused.
- Public demo data remains synthetic.
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true` is set in Preview and Production.
- `.vercelignore` excludes local `.env*` files and build artifacts from CLI deployments.

## Environment Variables

Use `.env.production.example` as the template. Do not commit real credentials.

Required:

- `DATABASE_URL`
- `REGPULSE_DISPLAY_TIMEZONE`
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`

Vercel/Neon also injects supporting `POSTGRES_*`, `PG*`, `NEON_PROJECT_ID`, and `DATABASE_URL_UNPOOLED` values. They must remain scoped to the correct environment.

## Migration and Seed Status

Completed on 2026-07-13:

- `prisma migrate deploy` applied committed migration `0001_init` to Preview.
- `prisma migrate deploy` applied committed migration `0001_init` to Production.
- Both databases were checked empty before seeding.
- Deterministic synthetic seed completed for Preview and Production.
- Seed verification counts in each environment: `users=6`, `frameworks=1`, `gaps=9`.
- `pnpm demo:reset` was run against both cloud env files and refused with exit code `1`.

## Deployment Verification

- Preview deployment target: `preview`, status `Ready`.
- Production deployment target: `production`, status `Ready`.
- Production smoke tests returned `200` for `/` and `/dashboard`.
- Production reset-like paths `/api/reset` and `/api/demo/reset` returned `404`.
- Recent production logs showed info-level `200` responses across dashboard, obligations, controls, evidence, assessments, gaps, incidents, third parties, reports and settings.
- Preview anonymous HTTP is protected by Vercel SSO; authenticated `vercel inspect` verified the preview deployment is `Ready`.

## Rollback

Rollback by promoting the previous Vercel deployment and restoring the corresponding managed database backup/branch snapshot. Do not point Production at Preview or local databases.

## Limitations

- Phase 1 originally shipped before app identity. Phase 2 now provides portfolio-safe identity, RBAC, guarded reset and authenticated smoke coverage.
- Preview deployment access is Vercel protected by account SSO.
- Production is a public synthetic portfolio demo; it must not contain real customer, supplier, incident or evidence data.
- There is no cloud reset endpoint. The local destructive reset script is intentionally blocked for cloud database URLs.
