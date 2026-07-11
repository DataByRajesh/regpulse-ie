# Security and Limitations

RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.

Sprint 2 limitations:

- No authentication or authorisation.
- Demo acting users are selected through deterministic forms/seeded actors.
- Metadata/reference evidence only; no real file uploads.
- No cloud storage.
- No production notifications.
- No real customer data or real PII.
- Synthetic DORA-oriented interpretation only.
- No gap/remediation workflow.
- SQLite local demo database.

Security-oriented decisions:

- Prisma is used from server-side query and service layers only.
- Mutations validate inputs with Zod.
- Workflow transitions are enforced in pure domain logic and service logic.
- Audit events are append-only in normal workflows.
- Stale forms use `updatedAt` optimistic-concurrency checks.
