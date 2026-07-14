import { describe, expect, it } from "vitest";
import { parseControlFilters, parseEvidenceFilters, parseObligationFilters } from "@/lib/filters";
import { coverageLabels, formatDate, obligationStatusLabels } from "@/lib/format";
import { calculateDashboardSummary, calculateMappingCoverage } from "@/lib/metrics";
import { canDecideEvidence, canTransitionEvidence, getEvidenceHealthState, isDueSoon, isExpired, isOverdue, nextSubmissionVersion } from "@/lib/evidence-rules";
import { calculateOverallResult, canApproveAssessment, canTransitionAssessment, hasSufficientApprovedEvidence } from "@/lib/assessment-rules";

describe("filter parsing", () => {
  it("strips empty strings before obligation enum validation", () => { expect(parseObligationFilters({ status: "", priority: "HIGH", search: "incident" })).toEqual({ priority: "HIGH", search: "incident" }); });
  it("rejects invalid obligation enum values", () => { expect(() => parseObligationFilters({ status: "CERTIFIED" })).toThrow(); });
  it("parses control filters and strips empty strings", () => { expect(parseControlFilters({ frequency: "", effectiveness: "INEFFECTIVE" })).toEqual({ effectiveness: "INEFFECTIVE" }); });
  it("rejects invalid control enum values", () => { expect(() => parseControlFilters({ controlType: "RANDOM" })).toThrow(); });
  it("parses evidence filters", () => { expect(parseEvidenceFilters({ status: "APPROVED", health: "" })).toEqual({ status: "APPROVED" }); });
});

describe("display and metrics", () => {
  it("centralises enum labels", () => { expect(obligationStatusLabels.ACTION_REQUIRED).toBe("Action required"); expect(coverageLabels.SUPPORTING).toBe("Supporting"); });
  it("formats dates in the display timezone", () => { expect(formatDate("2026-01-15T09:00:00.000Z")).toContain("2026"); });
  it("calculates mapping coverage", () => { expect(calculateMappingCoverage([{ coverageLevel: "FULL" }])).toBe("Ready for review"); expect(calculateMappingCoverage([{ coverageLevel: "SUPPORTING" }])).toBe("Partially ready"); expect(calculateMappingCoverage([])).toBe("Not assessed"); });
  it("generates dashboard summaries", () => { const summary = calculateDashboardSummary([{ status: "MAPPED", controlMappings: [{ coverageLevel: "FULL" }] }, { status: "ACTION_REQUIRED", controlMappings: [] }], [{ status: "ACTIVE", effectiveness: "EFFECTIVE", assessments: [{ overallResult: "SATISFACTORY", nextReviewDate: new Date("2026-01-25T00:00:00.000Z") }] }, { status: "UNDER_REVIEW", effectiveness: "INEFFECTIVE", assessments: [] }, { status: "DRAFT", effectiveness: "NOT_ASSESSED", assessments: [] }], new Date("2026-01-15T00:00:00.000Z")); expect(summary).toMatchObject({ totalObligations: 2, obligationsMapped: 1, obligationsRequiringAction: 1, activeControls: 1, controlsNeedingReview: 1, controlsNotAssessed: 1, ineffectiveControls: 1, upcomingAssessmentReviews: 1 }); });
});

describe("evidence workflow rules", () => {
  const now = new Date("2026-01-15T00:00:00.000Z");
  it("allows valid transitions and blocks invalid transitions", () => { expect(canTransitionEvidence("DRAFT", "REQUESTED")).toBe(true); expect(canTransitionEvidence("REQUESTED", "APPROVED")).toBe(false); expect(canTransitionEvidence("DRAFT", "SUBMITTED")).toBe(false); });
  it("handles due soon, overdue and expiry boundaries", () => { expect(isDueSoon(new Date("2026-01-22T00:00:00.000Z"), now)).toBe(true); expect(isOverdue(new Date("2026-01-14T00:00:00.000Z"), now, "REQUESTED")).toBe(true); expect(isExpired(new Date("2026-01-14T00:00:00.000Z"), now, "APPROVED")).toBe(true); });
  it("versions resubmissions", () => { expect(nextSubmissionVersion([{ submissionVersion: 1 }])).toBe(2); });
  it("requires independent review and rejection feedback", () => { expect(canDecideEvidence("UNDER_REVIEW", "usr-2", "usr-1", "APPROVE", "")).toBe(true); expect(canDecideEvidence("UNDER_REVIEW", "usr-1", "usr-1", "APPROVE", "")).toBe(false); expect(canDecideEvidence("UNDER_REVIEW", "usr-2", "usr-1", "REJECT", "")).toBe(false); });
  it("calculates health states", () => { expect(getEvidenceHealthState({ status: "REQUESTED", dueDate: new Date("2026-01-14T00:00:00.000Z") }, now)).toBe("OVERDUE"); expect(getEvidenceHealthState({ status: "APPROVED", validityEndDate: new Date("2026-02-01T00:00:00.000Z") }, now)).toBe("APPROVED"); });
});

describe("assessment workflow rules", () => {
  const now = new Date("2026-01-15T00:00:00.000Z");
  it("allows valid transitions and blocks direct approval", () => { expect(canTransitionAssessment("DRAFT", "IN_PROGRESS")).toBe(true); expect(canTransitionAssessment("DRAFT", "APPROVED")).toBe(false); });
  it("excludes expired or rejected evidence from sufficiency", () => { expect(hasSufficientApprovedEvidence([{ requestStatus: "APPROVED", validityEndDate: new Date("2026-02-01T00:00:00.000Z") }], now)).toBe(true); expect(hasSufficientApprovedEvidence([{ requestStatus: "REJECTED" }], now)).toBe(false); expect(hasSufficientApprovedEvidence([{ requestStatus: "APPROVED", validityEndDate: new Date("2026-01-01T00:00:00.000Z") }], now)).toBe(false); });
  it("calculates overall result deterministically", () => { expect(calculateOverallResult({ design: "EFFECTIVE", operation: "EFFECTIVE", hasApprovedEvidence: true, findings: [] })).toBe("SATISFACTORY"); expect(calculateOverallResult({ design: "PARTIALLY_EFFECTIVE", operation: "EFFECTIVE", hasApprovedEvidence: true, findings: [] })).toBe("NEEDS_IMPROVEMENT"); expect(calculateOverallResult({ design: "EFFECTIVE", operation: "EFFECTIVE", hasApprovedEvidence: true, findings: [{ severity: "CRITICAL", status: "OPEN" }] })).toBe("UNSATISFACTORY"); expect(calculateOverallResult({ design: "EFFECTIVE", operation: "EFFECTIVE", hasApprovedEvidence: false, findings: [] })).toBe("NOT_ASSESSED"); });
  it("requires independent assessment approval and rejection comments", () => { expect(canApproveAssessment("SUBMITTED", "usr-2", "usr-1", "", "APPROVE")).toBe(true); expect(canApproveAssessment("SUBMITTED", "usr-1", "usr-1", "", "APPROVE")).toBe(false); expect(canApproveAssessment("SUBMITTED", "usr-2", "usr-1", "", "REJECT")).toBe(false); });
});

import { canAcceptRisk, canReviewGapClosure, canSubmitGapClosure, canTransitionGap, hasDuplicateActiveGap, isGapOverdue, remediationActionReady } from "@/lib/gap-rules";
import { canCloseIncident, canTransitionIncident, incidentDuration, incidentGapEligible, reportingAssessmentReady } from "@/lib/incident-rules";
import { contractExpiryState, criticalServiceEvidenceSufficient, exitPlanHealth, internalRiskIndicator, reviewDueState, thirdPartyReviewReady } from "@/lib/third-party-rules";

describe("gap and remediation workflow rules", () => {
  it("allows valid transitions and blocks direct closure", () => { expect(canTransitionGap("OPEN", "PLANNED")).toBe(true); expect(canTransitionGap("OPEN", "CLOSED")).toBe(false); expect(canTransitionGap("READY_FOR_REVIEW", "IN_PROGRESS")).toBe(true); });
  it("calculates overdue state and remediation readiness", () => { expect(isGapOverdue(new Date("2026-01-01T00:00:00.000Z"), "IN_PROGRESS")).toBe(true); expect(isGapOverdue(new Date("2026-01-01T00:00:00.000Z"), "CLOSED")).toBe(false); expect(remediationActionReady({ status: "COMPLETED", completionSummary: "Done" })).toBe(true); expect(remediationActionReady({ status: "COMPLETED" })).toBe(false); });
  it("requires evidence, completed actions and independent review for closure", () => { expect(canSubmitGapClosure({ status: "AWAITING_EVIDENCE", closureSummary: "Ready to close", approvedEvidenceCount: 1, remediationActions: [{ status: "COMPLETED", completionSummary: "Done" }] })).toBe(true); expect(canSubmitGapClosure({ status: "AWAITING_EVIDENCE", closureSummary: "Ready", approvedEvidenceCount: 0, remediationActions: [{ status: "COMPLETED", completionSummary: "Done" }] })).toBe(false); expect(canReviewGapClosure("READY_FOR_REVIEW", "usr-2", "usr-1", "APPROVE_CLOSURE")).toBe(true); expect(canReviewGapClosure("READY_FOR_REVIEW", "usr-1", "usr-1", "APPROVE_CLOSURE")).toBe(false); expect(canReviewGapClosure("READY_FOR_REVIEW", "usr-2", "usr-1", "REJECT_CLOSURE", "Needs more evidence")).toBe(true); });
  it("handles accepted risk and source deduplication", () => { expect(canAcceptRisk("OPEN", "Accepted with review", new Date("2026-04-01"))).toBe(true); expect(canAcceptRisk("CLOSED", "Accepted", new Date("2026-04-01"))).toBe(false); expect(hasDuplicateActiveGap([{ status: "OPEN", sourceType: "ICT_INCIDENT", sourceIncidentId: "inc-1" }], { sourceType: "ICT_INCIDENT", sourceIncidentId: "inc-1" })).toBe(true); });
});

describe("ICT incident workflow rules", () => {
  it("allows valid transitions and blocks direct closure", () => { expect(canTransitionIncident("DETECTED", "TRIAGED")).toBe(true); expect(canTransitionIncident("DETECTED", "CLOSED")).toBe(false); expect(canTransitionIncident("INVESTIGATING", "RECOVERED", "Containment not applicable")).toBe(true); });
  it("calculates duration and closure readiness", () => { expect(incidentDuration(new Date("2026-01-15T00:00:00.000Z"), new Date("2026-01-15T05:00:00.000Z"))).toBe(5); expect(reportingAssessmentReady("POTENTIALLY_REPORTABLE", "Internal rationale")).toBe(true); expect(canCloseIncident({ status: "RECOVERED", rootCauseCategory: "PROCESS_FAILURE", rootCauseSummary: "Runbook gap", recoveredAt: new Date("2026-01-15"), reportingAssessment: "NOT_REPORTABLE", reportingRationale: "Internal only", actions: [{ status: "COMPLETED", completionSummary: "Done" }] })).toBe(true); });
  it("identifies gap eligibility", () => { expect(incidentGapEligible({ controlFailed: true })).toBe(true); expect(incidentGapEligible({ rootCauseCategory: "UNKNOWN" })).toBe(false); });
});

describe("third-party risk rules", () => {
  it("calculates review and contract states", () => { expect(reviewDueState(new Date("2026-01-01T00:00:00.000Z"))).toBe("OVERDUE"); expect(contractExpiryState(new Date("2026-02-01T00:00:00.000Z"))).toBe("EXPIRING_SOON"); });
  it("calculates exit-plan health and internal risk", () => { expect(exitPlanHealth("CRITICAL", "NOT_STARTED")).toBe("ACTION_REQUIRED"); expect(exitPlanHealth("CRITICAL", "TESTED")).toBe("READY_FOR_REVIEW"); expect(internalRiskIndicator({ serviceCriticality: "CRITICAL", riskTier: "HIGH", concentrationRiskLevel: "CRITICAL", exitPlanStatus: "TESTED", nextReviewDate: new Date("2026-03-01") })).toBe("ACTION_REQUIRED"); });
  it("checks evidence sufficiency and review readiness", () => { expect(criticalServiceEvidenceSufficient("CRITICAL", 1)).toBe(true); expect(criticalServiceEvidenceSufficient("CRITICAL", 0)).toBe(false); expect(thirdPartyReviewReady({ reviewerId: "usr-1", overallResult: "SATISFACTORY", findingsSummary: "Reviewed", nextReviewDate: new Date("2026-04-01") })).toBe(true); });
});

import { can, roleForUser } from "@/lib/auth";
import { enforceMutationRateLimit } from "@/lib/rate-limit";

describe("Phase 2 auth and rate limiting", () => {
  it("maps seeded role titles to server-side roles", () => {
    expect(roleForUser({ roleTitle: "Technology Risk Manager" })).toBe("TECHNOLOGY_RISK_MANAGER");
    expect(roleForUser({ roleTitle: "Administrator", email: "admin@example.test" })).toBe("ADMINISTRATOR");
  });

  it("enforces RBAC permissions by role", () => {
    expect(can("EVIDENCE_OWNER", "evidence:submit")).toBe(true);
    expect(can("EVIDENCE_OWNER", "gap:review")).toBe(false);
    expect(can("ADMINISTRATOR", "admin:operate")).toBe(true);
  });

  it("limits repeated mutation attempts per actor and action", () => {
    const user = { id: `usr-rate-${Date.now()}`, name: "Rate Test", email: "rate@example.test", roleTitle: "Administrator", department: "Test", role: "ADMINISTRATOR" as const };
    enforceMutationRateLimit(user, "unit-test", 2, 60_000);
    enforceMutationRateLimit(user, "unit-test", 2, 60_000);
    expect(() => enforceMutationRateLimit(user, "unit-test", 2, 60_000)).toThrow(/Too many/);
  });
});
import { csvEscape, normaliseReportId, REPORT_DEFINITIONS, toCsv, toMarkdownTable } from "@/lib/reports";

describe("Sprint 4 report packaging", () => {
  it("normalises known report identifiers and rejects unknown ones", () => {
    expect(normaliseReportId("open-gaps")).toBe("open-gaps");
    expect(normaliseReportId("sprint-5")).toBeNull();
    expect(REPORT_DEFINITIONS.map((definition) => definition.id)).toContain("audit-history");
  });

  it("escapes CSV and Markdown report output deterministically", () => {
    const columns = [{ key: "name", label: "Name" }, { key: "summary", label: "Summary" }];
    const rows = [{ name: "Gap, One", summary: "Needs \"evidence\"" }];

    expect(csvEscape("Gap, One")).toBe('"Gap, One"');
    expect(toCsv(columns, rows)).toContain('"Gap, One","Needs ""evidence"""');
    expect(toMarkdownTable(columns, rows)).toContain("| Gap, One | Needs \"evidence\" |");
  });
});
