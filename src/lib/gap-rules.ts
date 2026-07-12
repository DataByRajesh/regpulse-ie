export type GapStatus = "OPEN" | "PLANNED" | "IN_PROGRESS" | "AWAITING_EVIDENCE" | "READY_FOR_REVIEW" | "CLOSED" | "ACCEPTED_RISK" | "CANCELLED";
export type RiskSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type GapReviewDecision = "APPROVE_CLOSURE" | "REJECT_CLOSURE";
export type RemediationStatus = "NOT_STARTED" | "IN_PROGRESS" | "BLOCKED" | "COMPLETED" | "CANCELLED";

export const gapTransitions: Record<GapStatus, GapStatus[]> = {
  OPEN: ["PLANNED", "ACCEPTED_RISK", "CANCELLED"],
  PLANNED: ["IN_PROGRESS", "ACCEPTED_RISK"],
  IN_PROGRESS: ["AWAITING_EVIDENCE"],
  AWAITING_EVIDENCE: ["READY_FOR_REVIEW"],
  READY_FOR_REVIEW: ["CLOSED", "IN_PROGRESS"],
  CLOSED: [],
  ACCEPTED_RISK: [],
  CANCELLED: [],
};

export function canTransitionGap(from: string, to: string) {
  return (gapTransitions[from as GapStatus] ?? []).includes(to as GapStatus);
}

export function assertGapTransition(from: string, to: string) {
  if (!canTransitionGap(from, to)) throw new Error(`Invalid gap transition ${from} -> ${to}.`);
}

export function isGapOverdue(targetDate: Date, status: string, now = new Date("2026-01-15T09:00:00.000Z")) {
  return targetDate < now && !["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(status);
}

export type RemediationReadinessInput = { mandatory?: boolean; status: string; completionSummary?: string | null; cancellationReason?: string | null };
export type GapClosureReadinessInput = {
  status: string;
  closureSummary?: string | null;
  remediationActions: RemediationReadinessInput[];
  approvedEvidenceCount: number;
  closureSubmittedById?: string | null;
};

export function remediationActionReady(action: RemediationReadinessInput) {
  if (action.status === "COMPLETED") return Boolean(action.completionSummary?.trim());
  if (action.status === "CANCELLED") return Boolean(action.cancellationReason?.trim());
  return action.mandatory === false;
}

export function remediationProgress(actions: { status: string }[]) {
  if (!actions.length) return { completed: 0, total: 0, label: "0/0" };
  const completed = actions.filter((action) => ["COMPLETED", "CANCELLED"].includes(action.status)).length;
  return { completed, total: actions.length, label: `${completed}/${actions.length}` };
}

export function canSubmitGapClosure(input: GapClosureReadinessInput) {
  return input.status === "AWAITING_EVIDENCE" && Boolean(input.closureSummary?.trim()) && input.approvedEvidenceCount > 0 && input.remediationActions.length > 0 && input.remediationActions.every(remediationActionReady);
}

export function canReviewGapClosure(status: string, reviewerId: string, submitterId?: string | null, decision: GapReviewDecision = "APPROVE_CLOSURE", comment = "") {
  if (status !== "READY_FOR_REVIEW" || !submitterId || reviewerId === submitterId) return false;
  if (decision === "REJECT_CLOSURE" && !comment.trim()) return false;
  return true;
}

export function canAcceptRisk(status: string, reason: string, riskReviewDate?: Date | null) {
  return ["OPEN", "PLANNED"].includes(status) && Boolean(reason.trim()) && Boolean(riskReviewDate);
}

export function hasDuplicateActiveGap(existing: { status: string; sourceType: string; sourceAssessmentId?: string | null; sourceFindingId?: string | null; sourceEvidenceRequestId?: string | null; sourceIncidentId?: string | null; sourceThirdPartyServiceId?: string | null }[], candidate: Partial<{ sourceType: string; sourceAssessmentId: string; sourceFindingId: string; sourceEvidenceRequestId: string; sourceIncidentId: string; sourceThirdPartyServiceId: string }>) {
  return existing.some((gap) => !["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(gap.status) && gap.sourceType === candidate.sourceType && Boolean(
    (candidate.sourceAssessmentId && gap.sourceAssessmentId === candidate.sourceAssessmentId) ||
    (candidate.sourceFindingId && gap.sourceFindingId === candidate.sourceFindingId) ||
    (candidate.sourceEvidenceRequestId && gap.sourceEvidenceRequestId === candidate.sourceEvidenceRequestId) ||
    (candidate.sourceIncidentId && gap.sourceIncidentId === candidate.sourceIncidentId) ||
    (candidate.sourceThirdPartyServiceId && gap.sourceThirdPartyServiceId === candidate.sourceThirdPartyServiceId)
  ));
}
