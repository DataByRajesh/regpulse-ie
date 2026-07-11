# Evidence Workflow

Evidence is metadata-only in Sprint 2. The system stores safe references such as document IDs, ticket IDs, report IDs and controlled internal references. No binary file storage is implemented.

Lifecycle:

`DRAFT -> REQUESTED -> SUBMITTED -> UNDER_REVIEW -> APPROVED`

Rejected evidence follows:

`UNDER_REVIEW -> REJECTED -> SUBMITTED`

Versioning:

Each submission creates an immutable `EvidenceSubmission` with an incremented `submissionVersion`. Resubmission after rejection creates a new version and retains rejected history.

Review rules:

- Only submitted evidence can enter review.
- Only under-review evidence can be approved or rejected.
- Reviewer must differ from submitter.
- Rejection comment is mandatory.
- Approval applies to the reviewed version only.

Health states:

- Due soon means due within seven calendar days.
- Overdue means due date passed and evidence is not approved, cancelled or expired.
- Expired means approved evidence has passed its validity end date.
