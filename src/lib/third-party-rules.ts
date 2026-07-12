export function reviewDueState(nextReviewDate?: Date | null, now = new Date("2026-01-15T09:00:00.000Z")) {
  if (!nextReviewDate) return "MISSING";
  if (nextReviewDate < now) return "OVERDUE";
  const soon = new Date(now); soon.setDate(soon.getDate() + 45);
  return nextReviewDate <= soon ? "DUE_SOON" : "CURRENT";
}

export function contractExpiryState(contractEndDate?: Date | null, now = new Date("2026-01-15T09:00:00.000Z")) {
  if (!contractEndDate) return "OPEN_ENDED";
  if (contractEndDate < now) return "EXPIRED";
  const soon = new Date(now); soon.setDate(soon.getDate() + 90);
  return contractEndDate <= soon ? "EXPIRING_SOON" : "CURRENT";
}

export function exitPlanHealth(serviceCriticality: string, exitPlanStatus: string) {
  if (serviceCriticality !== "CRITICAL") return exitPlanStatus === "OUTDATED" ? "ACTION_REQUIRED" : "NOT_REQUIRED";
  if (["NOT_REQUIRED", "NOT_STARTED"].includes(exitPlanStatus)) return "ACTION_REQUIRED";
  if (["DRAFT", "OUTDATED"].includes(exitPlanStatus)) return "ACTION_REQUIRED";
  if (exitPlanStatus === "APPROVED") return "PARTIALLY_READY";
  if (exitPlanStatus === "TESTED") return "READY_FOR_REVIEW";
  return "NOT_ASSESSED";
}

export function criticalServiceEvidenceSufficient(serviceCriticality: string, approvedEvidenceCount: number) {
  return serviceCriticality !== "CRITICAL" || approvedEvidenceCount > 0;
}

export function internalRiskIndicator(input: { serviceCriticality: string; riskTier: string; concentrationRiskLevel: string; exitPlanStatus: string; nextReviewDate?: Date | null }, now = new Date("2026-01-15T09:00:00.000Z")) {
  if (input.riskTier === "CRITICAL" || input.concentrationRiskLevel === "CRITICAL") return "ACTION_REQUIRED";
  if (exitPlanHealth(input.serviceCriticality, input.exitPlanStatus) === "ACTION_REQUIRED") return "ACTION_REQUIRED";
  if (reviewDueState(input.nextReviewDate, now) === "OVERDUE") return "ACTION_REQUIRED";
  if (input.riskTier === "HIGH" || input.concentrationRiskLevel === "HIGH") return "PARTIALLY_READY";
  return "READY_FOR_REVIEW";
}

export function thirdPartyReviewReady(input: { reviewerId?: string; overallResult?: string; findingsSummary?: string; nextReviewDate?: Date | null }) {
  return Boolean(input.reviewerId && input.overallResult && input.findingsSummary?.trim() && input.nextReviewDate);
}
