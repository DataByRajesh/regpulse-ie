import type { AssessmentResult, AssessmentStatus } from "./format";

export const assessmentTransitions: Record<AssessmentStatus, AssessmentStatus[]> = {
  DRAFT: ["IN_PROGRESS"],
  IN_PROGRESS: ["SUBMITTED"],
  SUBMITTED: ["APPROVED", "REJECTED"],
  REJECTED: ["IN_PROGRESS"],
  APPROVED: [],
};

export function canTransitionAssessment(from: string, to: string) {
  return (assessmentTransitions[from as AssessmentStatus] ?? []).includes(to as AssessmentStatus);
}

export function assertAssessmentTransition(from: string, to: string) {
  if (!canTransitionAssessment(from, to)) throw new Error(`Invalid assessment transition ${from} -> ${to}`);
}

export function hasSufficientApprovedEvidence(evidence: { requestStatus: string; validityEndDate?: Date | null }[], now: Date) {
  return evidence.some((item) => item.requestStatus === "APPROVED" && (!item.validityEndDate || item.validityEndDate >= now));
}

export function calculateOverallResult(input: { design: string; operation: string; hasApprovedEvidence: boolean; findings: { severity: string; status: string }[] }): AssessmentResult {
  if (!input.design || !input.operation || input.design === "NOT_ASSESSED" || input.operation === "NOT_ASSESSED" || !input.hasApprovedEvidence) return "NOT_ASSESSED";
  if (input.findings.some((finding) => finding.severity === "CRITICAL" && finding.status !== "CLOSED")) return "UNSATISFACTORY";
  if (input.design === "INEFFECTIVE" || input.operation === "INEFFECTIVE") return "UNSATISFACTORY";
  if (input.design === "PARTIALLY_EFFECTIVE" || input.operation === "PARTIALLY_EFFECTIVE") return "NEEDS_IMPROVEMENT";
  return "SATISFACTORY";
}

export function canApproveAssessment(status: string, approverId: string, submittedById: string | null | undefined, comment: string, decision: "APPROVE" | "REJECT") {
  if (status !== "SUBMITTED") return false;
  if (!submittedById || approverId === submittedById) return false;
  if (decision === "REJECT" && comment.trim().length === 0) return false;
  return true;
}

export function findingSeveritySummary(findings: { severity: string }[]) {
  return { critical: findings.filter((item) => item.severity === "CRITICAL").length, high: findings.filter((item) => item.severity === "HIGH").length, total: findings.length };
}
