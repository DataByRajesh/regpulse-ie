# Cloud Phase 2 Hardening

Phase 2 introduces an authenticated, role-aware operating mode for both local development and Vercel cloud deployments.

## Implemented Local Hardening

- Signed HTTP-only session cookie: `regpulse_session`.
- Role simulation through `/login` using seeded RegPulse users.
- Server-side RBAC on every mutation server action.
- Mutation actor IDs are derived from the signed session, not hidden form fields.
- Authenticated audit entries continue to write seeded user IDs.
- Independent review rules remain enforced for evidence, assessments and gap closure.
- In-memory per-user/action mutation rate limiting protects server actions during local/demo use.
- Structured JSON logs are emitted for session and mutation events.
- Evidence-file storage adapter writes file bytes to local filesystem storage and stores database metadata in `EvidenceFile`.
- App routes are protected by Next `proxy.ts`; unauthenticated users are redirected to `/login`.

## Roles

Seeded local roles:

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
- `REGPULSE_STORAGE_ADAPTER` to the managed object-storage adapter selected for Production.
- `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`.

## Migration

Phase 2 adds migration `0002_phase2_hardening`, which creates `EvidenceFile` metadata records linked to evidence submissions and upload actors.

## Cloud Hardening Still Required

Before Phase 2 can be accepted as complete in cloud:

- Configure a production-grade authentication provider or harden the signed demo session behind Vercel access controls.
- Configure managed object storage and replace the placeholder managed adapter with real upload/read operations.
- Apply migration `0002_phase2_hardening` to Preview and Production.
- Set cloud `REGPULSE_SESSION_SECRET` and storage env vars in Preview and Production scopes.
- Deploy Preview and Production from `feature/cloud-phase-2-local-cloud-hardening`.
- Verify login, RBAC, audit actor identity, reset restrictions, evidence file metadata and production smoke tests.
- Add backup/recovery runbook evidence for the Neon resources and managed object storage.

## Limitations

The current Phase 2 slice provides a local and demo-cloud-compatible signed session strategy, not enterprise SSO. The filesystem storage adapter is local-only. Production object storage and provider-backed authentication remain the next Cloud Phase 2 tasks.