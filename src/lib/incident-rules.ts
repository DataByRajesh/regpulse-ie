export type ICTIncidentStatus = "DETECTED" | "TRIAGED" | "INVESTIGATING" | "CONTAINED" | "RECOVERED" | "CLOSED";

export const incidentTransitions: Record<ICTIncidentStatus, ICTIncidentStatus[]> = {
  DETECTED: ["TRIAGED"],
  TRIAGED: ["INVESTIGATING"],
  INVESTIGATING: ["CONTAINED", "RECOVERED"],
  CONTAINED: ["RECOVERED"],
  RECOVERED: ["CLOSED"],
  CLOSED: [],
};

export function canTransitionIncident(from: string, to: string, justification = "") {
  if (from === "INVESTIGATING" && to === "RECOVERED") return Boolean(justification.trim());
  return (incidentTransitions[from as ICTIncidentStatus] ?? []).includes(to as ICTIncidentStatus);
}

export function incidentDuration(detectedAt: Date, terminalAt?: Date | null) {
  return Math.max(0, Math.round(((terminalAt ?? new Date("2026-01-15T09:00:00.000Z")).getTime() - detectedAt.getTime()) / 36e5));
}

export function recoveryDuration(detectedAt: Date, recoveredAt?: Date | null) {
  return recoveredAt ? incidentDuration(detectedAt, recoveredAt) : null;
}

export function incidentActionReady(action: { mandatory?: boolean; status: string; completionSummary?: string | null }) {
  if (action.status === "COMPLETED") return Boolean(action.completionSummary?.trim());
  if (action.status === "CANCELLED") return true;
  return action.mandatory === false;
}

export function reportingAssessmentReady(assessment: string, rationale: string) {
  if (!["NOT_REPORTABLE", "POTENTIALLY_REPORTABLE", "REPORTABLE"].includes(assessment)) return false;
  return Boolean(rationale.trim());
}

export function canCloseIncident(input: { status: string; rootCauseCategory: string; rootCauseSummary: string; recoveredAt?: Date | null; reportingAssessment: string; reportingRationale: string; actions: { mandatory?: boolean; status: string; completionSummary?: string | null }[] }) {
  return input.status === "RECOVERED" && input.rootCauseCategory !== "UNKNOWN" && Boolean(input.rootCauseSummary.trim()) && Boolean(input.recoveredAt) && reportingAssessmentReady(input.reportingAssessment, input.reportingRationale) && input.actions.every(incidentActionReady);
}

export function incidentGapEligible(input: { controlFailed?: boolean; hasOverdueAction?: boolean; rootCauseCategory?: string }) {
  return Boolean(input.controlFailed || input.hasOverdueAction || ["PROCESS_FAILURE", "CONFIGURATION_ERROR", "SOFTWARE_DEFECT", "THIRD_PARTY_FAILURE", "CYBER_EVENT", "HUMAN_ERROR"].includes(input.rootCauseCategory ?? ""));
}
