# Cloud Phase 1 Deployment

Cloud Phase 1 targets a dedicated Vercel project named `regpulse-ie` with isolated Preview and Production PostgreSQL databases.

## Required Separation

- Local, Preview and Production must use separate databases.
- Preview and Production must use separate environment variables.
- PayGuard IE resources must not be reused.
- Public demo data must remain synthetic.
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true` must be set in Preview and Production.

## Environment Variables

Use `.env.production.example` as the template. Do not commit real credentials.

Required:

- `DATABASE_URL`
- `REGPULSE_DISPLAY_TIMEZONE`
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`

## Deployment Flow

1. Provision a dedicated Vercel project: `regpulse-ie`.
2. Provision a Preview PostgreSQL database or isolated branch.
3. Provision a Production PostgreSQL database or isolated branch.
4. Set environment variables in Vercel Preview and Production scopes.
5. Apply committed Prisma migrations to each cloud database through a controlled deployment or migration job.
6. Seed only synthetic demo data where intended.
7. Verify the regulatory disclaimer is visible and destructive reset is unavailable.

## Rollback

Rollback by promoting the previous Vercel deployment and restoring the corresponding managed database backup/branch snapshot. Do not point Production at Preview or local databases.
