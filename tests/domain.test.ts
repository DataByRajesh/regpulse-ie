import { describe, expect, it } from "vitest";
import { parseControlFilters, parseObligationFilters } from "@/lib/filters";
import { coverageLabels, formatDate, obligationStatusLabels } from "@/lib/format";
import { calculateDashboardSummary, calculateMappingCoverage } from "@/lib/metrics";

describe("filter parsing", () => {
  it("strips empty strings before obligation enum validation", () => {
    expect(parseObligationFilters({ status: "", priority: "HIGH", search: "incident" })).toEqual({ priority: "HIGH", search: "incident" });
  });

  it("rejects invalid obligation enum values", () => {
    expect(() => parseObligationFilters({ status: "CERTIFIED" })).toThrow();
  });

  it("parses control filters and strips empty strings", () => {
    expect(parseControlFilters({ frequency: "", effectiveness: "INEFFECTIVE" })).toEqual({ effectiveness: "INEFFECTIVE" });
  });

  it("rejects invalid control enum values", () => {
    expect(() => parseControlFilters({ controlType: "RANDOM" })).toThrow();
  });
});

describe("display and metrics", () => {
  it("centralises enum labels", () => {
    expect(obligationStatusLabels.ACTION_REQUIRED).toBe("Action required");
    expect(coverageLabels.SUPPORTING).toBe("Supporting");
  });

  it("formats dates in the display timezone", () => {
    expect(formatDate("2026-01-15T09:00:00.000Z")).toContain("2026");
  });

  it("calculates mapping coverage", () => {
    expect(calculateMappingCoverage([{ coverageLevel: "FULL" }])).toBe("Ready for review");
    expect(calculateMappingCoverage([{ coverageLevel: "SUPPORTING" }])).toBe("Partially ready");
    expect(calculateMappingCoverage([])).toBe("Not assessed");
  });

  it("generates dashboard summaries", () => {
    const summary = calculateDashboardSummary(
      [{ status: "MAPPED", controlMappings: [{ coverageLevel: "FULL" }] }, { status: "ACTION_REQUIRED", controlMappings: [] }],
      [{ status: "ACTIVE", effectiveness: "EFFECTIVE", assessments: [{ overallResult: "SATISFACTORY", nextReviewDate: new Date("2026-01-25T00:00:00.000Z") }] }, { status: "UNDER_REVIEW", effectiveness: "INEFFECTIVE", assessments: [] }, { status: "DRAFT", effectiveness: "NOT_ASSESSED", assessments: [] }],
      new Date("2026-01-15T00:00:00.000Z"),
    );
    expect(summary).toMatchObject({ totalObligations: 2, obligationsMapped: 1, obligationsRequiringAction: 1, activeControls: 1, controlsNeedingReview: 1, controlsNotAssessed: 1, ineffectiveControls: 1, upcomingAssessmentReviews: 1 });
  });
});