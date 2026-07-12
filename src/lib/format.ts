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
export type GapStatus = "OPEN" | "PLANNED" | "IN_PROGRESS" | "AWAITING_EVIDENCE" | "READY_FOR_REVIEW" | "CLOSED" | "ACCEPTED_RISK" | "CANCELLED";
export type RiskSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type GapSourceType = "CONTROL_ASSESSMENT" | "ASSESSMENT_FINDING" | "EVIDENCE_REVIEW" | "ICT_INCIDENT" | "THIRD_PARTY_REVIEW" | "MANUAL";
export type RemediationActionStatus = "NOT_STARTED" | "IN_PROGRESS" | "BLOCKED" | "COMPLETED" | "CANCELLED";
export type ICTIncidentStatus = "DETECTED" | "TRIAGED" | "INVESTIGATING" | "CONTAINED" | "RECOVERED" | "CLOSED";
export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ReportingAssessment = "NOT_ASSESSED" | "NOT_REPORTABLE" | "POTENTIALLY_REPORTABLE" | "REPORTABLE";
export type ProviderCriticality = "NON_CRITICAL" | "IMPORTANT" | "CRITICAL";
export type ThirdPartyRiskTier = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ServiceCriticality = "NON_CRITICAL" | "IMPORTANT" | "CRITICAL";
export type ConcentrationRiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ExitPlanStatus = "NOT_REQUIRED" | "NOT_STARTED" | "DRAFT" | "APPROVED" | "TESTED" | "OUTDATED";
export type ThirdPartyReviewResult = "SATISFACTORY" | "NEEDS_IMPROVEMENT" | "UNSATISFACTORY";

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
export const gapStatusLabels: Record<string, string> = { OPEN: "Open", PLANNED: "Planned", IN_PROGRESS: "In progress", AWAITING_EVIDENCE: "Awaiting evidence", READY_FOR_REVIEW: "Ready for review", CLOSED: "Closed", ACCEPTED_RISK: "Accepted risk", CANCELLED: "Cancelled" };
export const riskSeverityLabels: Record<string, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", CRITICAL: "Critical" };
export const gapSourceTypeLabels: Record<string, string> = { CONTROL_ASSESSMENT: "Control assessment", ASSESSMENT_FINDING: "Assessment finding", EVIDENCE_REVIEW: "Evidence review", ICT_INCIDENT: "ICT incident", THIRD_PARTY_REVIEW: "Third-party review", MANUAL: "Manual" };
export const remediationActionStatusLabels: Record<string, string> = { NOT_STARTED: "Not started", IN_PROGRESS: "In progress", BLOCKED: "Blocked", COMPLETED: "Completed", CANCELLED: "Cancelled" };
export const incidentStatusLabels: Record<string, string> = { DETECTED: "Detected", TRIAGED: "Triaged", INVESTIGATING: "Investigating", CONTAINED: "Contained", RECOVERED: "Recovered", CLOSED: "Closed" };
export const incidentSeverityLabels: Record<string, string> = riskSeverityLabels;
export const reportingAssessmentLabels: Record<string, string> = { NOT_ASSESSED: "Not assessed", NOT_REPORTABLE: "Not reportable", POTENTIALLY_REPORTABLE: "Potentially reportable", REPORTABLE: "Reportable" };
export const providerCriticalityLabels: Record<string, string> = { NON_CRITICAL: "Non-critical", IMPORTANT: "Important", CRITICAL: "Critical" };
export const thirdPartyRiskTierLabels: Record<string, string> = riskSeverityLabels;
export const serviceCriticalityLabels: Record<string, string> = providerCriticalityLabels;
export const concentrationRiskLabels: Record<string, string> = riskSeverityLabels;
export const exitPlanStatusLabels: Record<string, string> = { NOT_REQUIRED: "Not required", NOT_STARTED: "Not started", DRAFT: "Draft", APPROVED: "Approved", TESTED: "Tested", OUTDATED: "Outdated" };
export const thirdPartyReviewResultLabels: Record<string, string> = assessmentResultLabels;
export const readinessLabels: Record<string, string> = { NOT_ASSESSED: "Not assessed", ACTION_REQUIRED: "Action required", PARTIALLY_READY: "Partially ready", READY_FOR_REVIEW: "Ready for review", NOT_REQUIRED: "Not required", MISSING: "Missing", OVERDUE: "Overdue", DUE_SOON: "Due soon", CURRENT: "Current", EXPIRED: "Expired", EXPIRING_SOON: "Expiring soon", OPEN_ENDED: "Open ended" };

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IE", { timeZone: DISPLAY_TIMEZONE, year: "numeric", month: "short", day: "2-digit" }).format(new Date(value));
}

export function badgeTone(value: string) {
  if (["CRITICAL", "ACTION_REQUIRED", "INEFFECTIVE", "UNSATISFACTORY", "OVERDUE", "EXPIRED", "REJECTED", "BLOCKED", "REPORTABLE", "OUTDATED", "NOT_STARTED"].includes(value)) return "danger";
  if (["HIGH", "IN_REVIEW", "PARTIALLY_EFFECTIVE", "NEEDS_IMPROVEMENT", "UNDER_REVIEW", "PARTIAL", "DUE_SOON", "SUBMITTED", "IN_PROGRESS", "OPEN", "PLANNED", "AWAITING_EVIDENCE", "READY_FOR_REVIEW", "TRIAGED", "INVESTIGATING", "CONTAINED", "RECOVERED", "POTENTIALLY_REPORTABLE", "DRAFT", "IMPORTANT", "PARTIALLY_READY", "EXPIRING_SOON"].includes(value)) return "warning";
  if (["MAPPED", "EFFECTIVE", "SATISFACTORY", "FULL", "ACTIVE", "APPROVED", "ON_TRACK", "CLOSED", "ACCEPTED_RISK", "COMPLETED", "TESTED", "READY_FOR_REVIEW", "CURRENT", "NOT_REPORTABLE"].includes(value)) return "success";
  return "neutral";
}
