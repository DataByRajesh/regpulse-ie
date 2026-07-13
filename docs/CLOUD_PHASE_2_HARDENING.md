# Cloud Phase 2 Hardening

Phase 2 introduces an authenticated, role-aware operating mode for both local development and Vercel cloud deployments.

## Implemented Hardening

- Signed HTTP-only session cookie: `regpulse_session`.
- Role simulation through `/login` using seeded RegPulse users.
- Server-side RBAC on every mutation server action.
- Mutation actor IDs are derived from the signed session, not hidden form fields.
- Authenticated audit entries continue to write seeded user IDs.
- Independent review rules remain enforced for evidence, assessments and gap closure.
- In-memory per-user/action mutation rate limiting protects server actions during local/demo use.
- Structured JSON logs are emitted for session and mutation events.
- Evidence-file storage adapter writes file bytes to local filesystem storage in development and Vercel Blob in cloud.
- App routes are protected by Next `proxy.ts`; unauthenticated users are redirected to `/login`.

## Roles

Seeded roles:

- Operational Resilience Analyst
- Control Owner
- Evidence Owner
- Independent Reviewer
- Technology Risk Manager
- Administrator

The local test suite signs in as `Roisin Admin` for broad workflow setup and switches to `Sadhbh Kelly` where independent review is required.

## Environment Variables

Local defaults are represented in `.env.local.example` and `.env.test.example`:

- `REGPULSE_SESSION_SECRET`
- `REGPULSE_STORAGE_ADAPTER=filesystem`
- `REGPULSE_EVIDENCE_STORAGE_PATH=.regpulse-evidence`

Cloud environments must set:

- `REGPULSE_SESSION_SECRET` to a high-entropy Vercel secret.
- `REGPULSE_STORAGE_ADAPTER=vercel-blob` with `BLOB_READ_WRITE_TOKEN` for Vercel Blob evidence-file storage.
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`.

## Migration

Phase 2 adds migration `0002_phase2_hardening`, which creates `EvidenceFile` metadata records linked to evidence submissions and upload actors.

On 2026-07-13, migration `0002_phase2_hardening` was applied successfully to the dedicated Preview and Production PostgreSQL databases from the ignored Phase 1 env files.

## Cloud Data Checks

On 2026-07-13, Preview and Production were reseeded with deterministic synthetic Phase 2 demo data after migration. Read-only smoke counts matched in both environments:

- Users: 7
- Controls: 15
- Gaps: 9
- ICT incidents: 5
- Third-party services: 5
- Evidence files: 0

The guarded destructive reset was run against both cloud env files and refused with exit code `1` because the database URLs are not local RegPulse databases.

## Backup and Recovery Runbook

- PostgreSQL: use the managed Neon/Vercel Postgres point-in-time restore controls for environment-specific recovery, then re-run `pnpm exec prisma migrate deploy` against the restored database before releasing traffic.
- Evidence files: retain Vercel Blob as the source of truth for uploaded evidence artefacts. Recovery requires restoring database metadata and verifying every `EvidenceFile.storageKey` still resolves in the Blob store.
- Migrations: all schema changes must be committed under `prisma/migrations`. Rollback is by forward migration or database restore; destructive manual schema edits are prohibited for Preview and Production.
- Verification: after recovery, run a read-only smoke test, sign in through `/login`, confirm RBAC-protected mutations still record authenticated audit actors, and attach a synthetic evidence file in Preview before Production acceptance.

## Remaining Cloud Gate

The code, migrations and cloud data are ready for deployment, but final Vercel deployment verification requires valid project access for `regpulse-ie`:

- The saved Vercel CLI token returned `The specified token is not valid`.
- The connected Vercel app could list team `team_eYfFWCwi1Hh0FJoPORmr6pcb`, but it did not expose the `regpulse-ie` project listed in `.vercel/project.json`.
- `REGPULSE_SESSION_SECRET`, `REGPULSE_STORAGE_ADAPTER=vercel-blob` and `BLOB_READ_WRITE_TOKEN` still need to be confirmed in Vercel Preview and Production runtime env vars before cloud login/upload smoke tests can be accepted.

## Limitations

The current Phase 2 slice provides a local and demo-cloud-compatible signed session strategy, not enterprise SSO. Local filesystem evidence storage remains local-only; cloud evidence files use Vercel Blob when the storage env vars are configured.