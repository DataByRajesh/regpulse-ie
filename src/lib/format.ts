export const DISPLAY_TIMEZONE = process.env.REGPULSE_DISPLAY_TIMEZONE ?? "Europe/Dublin";
export const DISCLAIMER = "RegPulse IE is a portfolio demonstration and does not provide legal advice or certify regulatory compliance.";

export type ObligationStatus = "NOT_ASSESSED" | "IN_REVIEW" | "MAPPED" | "ACTION_REQUIRED";
export type ObligationPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ControlType = "PREVENTIVE" | "DETECTIVE" | "CORRECTIVE";
export type ControlOperationType = "MANUAL" | "AUTOMATED" | "HYBRID";
export type ControlFrequency = "CONTINUOUS" | "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "ANNUAL" | "EVENT_DRIVEN";
export type ControlStatus = "DRAFT" | "ACTIVE" | "UNDER_REVIEW" | "RETIRED";
export type ControlEffectiveness = "NOT_ASSESSED" | "EFFECTIVE" | "PARTIALLY_EFFECTIVE" | "INEFFECTIVE";
export type CoverageLevel = "FULL" | "PARTIAL" | "SUPPORTING";
export type EvidenceType = "POLICY" | "PROCEDURE" | "REPORT" | "SYSTEM_RECORD" | "TEST_RESULT" | "MEETING_RECORD" | "CONTRACT" | "OTHER";
export type AssessmentResult = "NOT_ASSESSED" | "SATISFACTORY" | "NEEDS_IMPROVEMENT" | "UNSATISFACTORY";
export type EvidenceRequestStatus = "DRAFT" | "REQUESTED" | "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "EXPIRED" | "CANCELLED";
export type EvidenceReviewDecision = "APPROVE" | "REJECT";
export type EvidenceHealthState = "NOT_REQUESTED" | "MISSING" | "ON_TRACK" | "DUE_SOON" | "OVERDUE" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "EXPIRED";
export type AssessmentStatus = "DRAFT" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "REJECTED";
export type EffectivenessRating = "NOT_ASSESSED" | "EFFECTIVE" | "PARTIALLY_EFFECTIVE" | "INEFFECTIVE";
export type FindingSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type FindingStatus = "OPEN" | "ACKNOWLEDGED" | "CLOSED";

export const obligationStatusLabels: Record<string, string> = { NOT_ASSESSED: "Not assessed", IN_REVIEW: "In review", MAPPED: "Mapped", ACTION_REQUIRED: "Action required" };
export const obligationPriorityLabels: Record<string, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", CRITICAL: "Critical" };
export const controlTypeLabels: Record<string, string> = { PREVENTIVE: "Preventive", DETECTIVE: "Detective", CORRECTIVE: "Corrective" };
export const operationTypeLabels: Record<string, string> = { MANUAL: "Manual", AUTOMATED: "Automated", HYBRID: "Hybrid" };
export const frequencyLabels: Record<string, string> = { CONTINUOUS: "Continuous", DAILY: "Daily", WEEKLY: "Weekly", MONTHLY: "Monthly", QUARTERLY: "Quarterly", ANNUAL: "Annual", EVENT_DRIVEN: "Event driven" };
export const controlStatusLabels: Record<string, string> = { DRAFT: "Draft", ACTIVE: "Active", UNDER_REVIEW: "Under review", RETIRED: "Retired" };
export const effectivenessLabels: Record<string, string> = { NOT_ASSESSED: "Not assessed", EFFECTIVE: "Effective", PARTIALLY_EFFECTIVE: "Partially effective", INEFFECTIVE: "Ineffective" };
export const coverageLabels: Record<string, string> = { FULL: "Full", PARTIAL: "Partial", SUPPORTING: "Supporting" };
export const evidenceTypeLabels: Record<string, string> = { POLICY: "Policy", PROCEDURE: "Procedure", REPORT: "Report", SYSTEM_RECORD: "System record", TEST_RESULT: "Test result", MEETING_RECORD: "Meeting record", CONTRACT: "Contract", OTHER: "Other" };
export const assessmentResultLabels: Record<string, string> = { NOT_ASSESSED: "Not assessed", SATISFACTORY: "Satisfactory", NEEDS_IMPROVEMENT: "Needs improvement", UNSATISFACTORY: "Unsatisfactory" };
export const evidenceRequestStatusLabels: Record<string, string> = { DRAFT: "Draft", REQUESTED: "Requested", SUBMITTED: "Submitted", UNDER_REVIEW: "Under review", APPROVED: "Approved", REJECTED: "Rejected", EXPIRED: "Expired", CANCELLED: "Cancelled" };
export const evidenceReviewDecisionLabels: Record<string, string> = { APPROVE: "Approve", REJECT: "Reject" };
export const evidenceHealthLabels: Record<string, string> = { NOT_REQUESTED: "Not requested", MISSING: "Missing", ON_TRACK: "On track", DUE_SOON: "Due soon", OVERDUE: "Overdue", UNDER_REVIEW: "Under review", APPROVED: "Approved", REJECTED: "Rejected", EXPIRED: "Expired" };
export const assessmentStatusLabels: Record<string, string> = { DRAFT: "Draft", IN_PROGRESS: "In progress", SUBMITTED: "Awaiting approval", APPROVED: "Approved", REJECTED: "Rejected" };
export const findingSeverityLabels: Record<string, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", CRITICAL: "Critical" };
export const findingStatusLabels: Record<string, string> = { OPEN: "Open", ACKNOWLEDGED: "Acknowledged", CLOSED: "Closed" };

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IE", { timeZone: DISPLAY_TIMEZONE, year: "numeric", month: "short", day: "2-digit" }).format(new Date(value));
}

export function badgeTone(value: string) {
  if (["CRITICAL", "ACTION_REQUIRED", "INEFFECTIVE", "UNSATISFACTORY", "OVERDUE", "EXPIRED", "REJECTED"].includes(value)) return "danger";
  if (["HIGH", "IN_REVIEW", "PARTIALLY_EFFECTIVE", "NEEDS_IMPROVEMENT", "UNDER_REVIEW", "PARTIAL", "DUE_SOON", "SUBMITTED", "IN_PROGRESS", "OPEN"].includes(value)) return "warning";
  if (["MAPPED", "EFFECTIVE", "SATISFACTORY", "FULL", "ACTIVE", "APPROVED", "ON_TRACK", "CLOSED"].includes(value)) return "success";
  return "neutral";
}
