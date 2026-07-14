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

Cloud environments are configured with:

- `REGPULSE_SESSION_SECRET` as a sensitive Vercel secret.
- `REGPULSE_STORAGE_ADAPTER=vercel-blob`.
- `BLOB_READ_WRITE_TOKEN` injected from the linked private Vercel Blob store.
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`.
- `DATABASE_URL` scoped separately for Preview and Production.

On 2026-07-14, the Phase 2 Preview branch and Production environment both had all required runtime keys present. Sensitive values were verified by presence only; secret values were not printed.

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

## Cloud Deployment Checks

On 2026-07-14, private Vercel Blob store `regpulse-ie-evidence-linked` was created and linked to `regpulse-ie` for Preview and Production. Empty unlinked stores created during CLI prompt retries were deleted.

The Phase 2 Preview deployment was redeployed after env configuration:

- Preview URL: `https://regpulse-n5m1adpwv-rajs-projects-6830d68b.vercel.app`
- Deployment ID: `dpl_Bn6QBHwgtrAW6jDgP6ZBs8BHas1m`
- Vercel status: `Ready`
- Recent preview error logs: none found after redeploy
- Authenticated `vercel curl` fetched `/login` behind Vercel protection and rendered the Phase 2 identity page with seeded users including `Roisin Admin`

Anonymous browser access still lands on the Vercel SSO screen, which confirms preview protection is active. Browser automation could not reuse the CLI's Vercel auth session, so full visual click-through remains a manual protected-preview check.

## Backup and Recovery Runbook

- PostgreSQL: use the managed Neon/Vercel Postgres point-in-time restore controls for environment-specific recovery, then re-run `pnpm exec prisma migrate deploy` against the restored database before releasing traffic.
- Evidence files: retain Vercel Blob as the source of truth for uploaded evidence artefacts. Recovery requires restoring database metadata and verifying every `EvidenceFile.storageKey` still resolves in the Blob store.
- Migrations: all schema changes must be committed under `prisma/migrations`. Rollback is by forward migration or database restore; destructive manual schema edits are prohibited for Preview and Production.
- Verification: after recovery, run a read-only smoke test, sign in through `/login`, confirm RBAC-protected mutations still record authenticated audit actors, and attach a synthetic evidence file in Preview before Production acceptance.

## Limitations

The current Phase 2 slice provides a local and demo-cloud-compatible signed session strategy, not enterprise SSO. Local filesystem evidence storage remains local-only; cloud evidence files use Vercel Blob when the storage env vars are configured.