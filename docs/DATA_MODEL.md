# Data Model

Sprint 2 extends the Sprint 1 model with:

- `EvidenceRequest`
- `EvidenceSubmission`
- `EvidenceReview`
- `AssessmentEvidenceLink`
- `AssessmentFinding`
- Extended `ControlAssessment` fields for status, references, period, submission, approval and management response.

The local SQLite demo stores enum-like values as text with TypeScript/Zod validation and central display labels. This preserves Prisma/SQLite compatibility for the portfolio demo.

Seed scenarios include draft, requested, due-soon, overdue, submitted, under-review, rejected, resubmitted, approved and expired evidence, plus draft, submitted and approved assessment cases with findings.
