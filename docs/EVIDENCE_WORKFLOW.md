# Evidence Workflow

Evidence requests track ownership, due dates, review status and immutable submission versions. Evidence submissions can include safe references and, in Phase 2 environments, file metadata backed by the configured storage adapter.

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

File storage:

- Local and test use the filesystem adapter.
- Preview and Production use private Vercel Blob when `REGPULSE_STORAGE_ADAPTER=vercel-blob` and `BLOB_READ_WRITE_TOKEN` are configured.
- Evidence file records preserve filename, content type, size, checksum and storage key metadata.

Health states:

- Due soon means due within seven calendar days.
- Overdue means due date passed and evidence is not approved, cancelled or expired.
- Expired means approved evidence has passed its validity end date.
