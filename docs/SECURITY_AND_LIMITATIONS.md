# Security and Limitations

RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.

Current limitations:

- No authentication or authorisation in the application.
- Demo acting users are selected through deterministic forms/seeded actors.
- Metadata/reference evidence only; no real file uploads.
- No external incident submission.
- No real supplier integration.
- No production notifications.
- No real customer data or real PII.
- Synthetic DORA-oriented interpretation only.
- Preview deployment access is protected by Vercel SSO, not app-level auth.
- Production deployment is a public synthetic demo.

Security-oriented decisions:

- Prisma is used from server-side query and service layers only.
- Mutations validate inputs with Zod.
- Workflow transitions are enforced in pure domain logic and service logic.
- Audit events are append-only in normal workflows.
- Stale forms use `updatedAt` optimistic-concurrency checks.

## Sprint 3 Limitations

Sprint 3 workflow data remains synthetic. There is no legal advice, external incident submission, real supplier integration, external data, cloud storage, notifications, production risk engine or real PII. All providers, incidents and evidence references are synthetic. DORA-oriented logic is simplified internal interpretation only.

## Phase 1 Environment Separation

Local, Preview and Production do not share databases. Preview and Production use separate Neon PostgreSQL resources and scoped Vercel `DATABASE_URL` values. Destructive reset is guarded to local RegPulse IE databases only and is disabled in Vercel with `REGPULSE_DISABLE_DESTRUCTIVE_RESET=true`. No production credentials, real supplier data or PayGuard resources are committed or referenced.

The Vercel CLI deployment path uses `.vercelignore` to exclude local `.env*` files and build artifacts from uploads. Real cloud credentials must stay in Vercel environment variables or local ignored files only.
## Phase 2 Hardening

Phase 2 adds signed HTTP-only demo sessions, server-side RBAC, authenticated audit actors, mutation rate limiting, structured JSON logs and an evidence-file storage adapter. Hidden form actor IDs are no longer trusted by server actions.

Remaining limitations: the current authentication strategy is suitable for a hardened portfolio demo but is not enterprise SSO; local filesystem evidence storage must be replaced by managed object storage before Phase 2 cloud acceptance; rate limiting is in-memory and should be backed by managed storage for multi-instance production use.