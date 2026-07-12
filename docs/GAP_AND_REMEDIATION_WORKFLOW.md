# Gap And Remediation Workflow

Gap statuses are `OPEN`, `PLANNED`, `IN_PROGRESS`, `AWAITING_EVIDENCE`, `READY_FOR_REVIEW`, `CLOSED`, `ACCEPTED_RISK` and `CANCELLED`.

Valid closure requires completed or formally cancelled mandatory remediation actions, linked approved evidence, a closure summary, optimistic concurrency, and an independent reviewer. Accepted risk is separate from closure and records reason, approver and review date.

Gaps can originate from control assessments, assessment findings, evidence review, ICT incidents, third-party reviews/services, or manual entry. Source links are retained as audit context and duplicate active source gaps are blocked in service rules.
