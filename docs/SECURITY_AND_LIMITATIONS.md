# Security and Limitations

RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.

Limitations:

- Simplified regulatory content only.
- No complete DORA coverage.
- No authentication or authorisation.
- Synthetic data only, no real PII.
- SQLite local demo database.
- Read-only Sprint 1 workflows.
- Evidence, gaps, incidents, reports and third-party operational workflows are deferred.

Security posture:

- Prisma is only imported through server-side query modules.
- Query parameters are validated with Zod.
- No secrets are required beyond local `DATABASE_URL`.
- The local `.env` uses a project SQLite file only.