# Control Assessment Workflow

Assessment lifecycle:

`DRAFT -> IN_PROGRESS -> SUBMITTED -> APPROVED`

Rejected assessments return to `IN_PROGRESS`.

Assessments link approved evidence versions through `AssessmentEvidenceLink`, preserving the exact submission used for the assessment. Rejected or expired evidence does not satisfy the approved-evidence requirement.

Overall result logic:

- Missing ratings or missing approved evidence -> `NOT_ASSESSED`.
- Any open critical finding -> `UNSATISFACTORY`.
- Ineffective design or operation -> `UNSATISFACTORY`.
- Partially effective design or operation -> `NEEDS_IMPROVEMENT`.
- Effective design and operation with sufficient approved evidence -> `SATISFACTORY`.

Approval rules:

- Only submitted assessments can be approved or rejected.
- Approver must differ from submitter.
- Rejection comment is mandatory.
- Approval finalises the result but does not claim regulatory compliance.
