# Security and Limitations

RegPulse IE is a portfolio demonstration with synthetic data. It does not provide legal advice, regulatory certification or a production operating model for a regulated institution.

Implemented safeguards:

- Portfolio-safe role selection and server-side session cookies.
- RBAC checks for sensitive evidence, assessment, gap, incident, third-party and admin actions.
- Independent review rules for evidence, assessments and gap closure.
- Guarded destructive reset that is blocked for cloud environments.
- Mutation rate limiting for server actions.
- Private evidence-file storage through filesystem locally and Vercel Blob in cloud.
- Audit events for seeded operational workflows and authenticated mutation paths.

Known limitations:

- No production SSO or enterprise identity provider integration.
- No notifications, background jobs, queue workers or scheduled control attestations.
- No real regulated institution data; all scenarios are deterministic synthetic examples.
- DORA-oriented labels and workflow rules are simplified for portfolio review.
- Report exports are operational demo exports, not formal regulatory submissions.
