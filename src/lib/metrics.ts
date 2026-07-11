import type { AssessmentResult, ControlEffectiveness, ControlStatus, CoverageLevel, ObligationStatus } from "./format";

export type ObligationMetricInput = { status: ObligationStatus | string; controlMappings: { coverageLevel: CoverageLevel | string }[] };
export type ControlMetricInput = { status: ControlStatus | string; effectiveness: ControlEffectiveness | string; assessments: { nextReviewDate: Date; overallResult: AssessmentResult | string }[] };

export function calculateMappingCoverage(mappings: { coverageLevel: CoverageLevel | string }[]) {
  if (mappings.some((mapping) => mapping.coverageLevel === "FULL")) return "Ready for review";
  if (mappings.some((mapping) => mapping.coverageLevel === "PARTIAL" || mapping.coverageLevel === "SUPPORTING")) return "Partially ready";
  return "Not assessed";
}

export function calculateDashboardSummary(obligations: ObligationMetricInput[], controls: ControlMetricInput[], now = new Date("2026-01-15T00:00:00.000Z")) {
  const upcomingWindow = new Date(now);
  upcomingWindow.setDate(upcomingWindow.getDate() + 45);
  return {
    totalObligations: obligations.length,
    obligationsMapped: obligations.filter((item) => item.status === "MAPPED").length,
    obligationsRequiringAction: obligations.filter((item) => item.status === "ACTION_REQUIRED").length,
    activeControls: controls.filter((item) => item.status === "ACTIVE").length,
    controlsNeedingReview: controls.filter((item) => item.status === "UNDER_REVIEW" || item.effectiveness === "PARTIALLY_EFFECTIVE").length,
    controlsNotAssessed: controls.filter((item) => item.effectiveness === "NOT_ASSESSED").length,
    ineffectiveControls: controls.filter((item) => item.effectiveness === "INEFFECTIVE").length,
    upcomingAssessmentReviews: controls.filter((item) => item.assessments.some((assessment) => assessment.nextReviewDate >= now && assessment.nextReviewDate <= upcomingWindow)).length,
  };
}
