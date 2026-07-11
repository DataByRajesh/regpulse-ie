import { z } from "zod";

const emptyToUndefined = (value: unknown) => value === "" ? undefined : value;
const optionalString = z.preprocess(emptyToUndefined, z.string().trim().optional());
const linkedSchema = z.preprocess(emptyToUndefined, z.enum(["linked", "unlinked"]).optional());

export const obligationFilterSchema = z.object({
  search: optionalString,
  domain: optionalString,
  priority: z.preprocess(emptyToUndefined, z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional()),
  status: z.preprocess(emptyToUndefined, z.enum(["NOT_ASSESSED", "IN_REVIEW", "MAPPED", "ACTION_REQUIRED"]).optional()),
  owner: optionalString,
  linked: linkedSchema,
});

export const controlFilterSchema = z.object({
  search: optionalString,
  owner: optionalString,
  controlType: z.preprocess(emptyToUndefined, z.enum(["PREVENTIVE", "DETECTIVE", "CORRECTIVE"]).optional()),
  operationType: z.preprocess(emptyToUndefined, z.enum(["MANUAL", "AUTOMATED", "HYBRID"]).optional()),
  frequency: z.preprocess(emptyToUndefined, z.enum(["CONTINUOUS", "DAILY", "WEEKLY", "MONTHLY", "QUARTERLY", "ANNUAL", "EVENT_DRIVEN"]).optional()),
  status: z.preprocess(emptyToUndefined, z.enum(["DRAFT", "ACTIVE", "UNDER_REVIEW", "RETIRED"]).optional()),
  effectiveness: z.preprocess(emptyToUndefined, z.enum(["NOT_ASSESSED", "EFFECTIVE", "PARTIALLY_EFFECTIVE", "INEFFECTIVE"]).optional()),
});

export const evidenceFilterSchema = z.object({
  search: optionalString,
  control: optionalString,
  owner: optionalString,
  status: z.preprocess(emptyToUndefined, z.enum(["DRAFT", "REQUESTED", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "EXPIRED", "CANCELLED"]).optional()),
  health: z.preprocess(emptyToUndefined, z.enum(["NOT_REQUESTED", "MISSING", "ON_TRACK", "DUE_SOON", "OVERDUE", "UNDER_REVIEW", "APPROVED", "REJECTED", "EXPIRED"]).optional()),
});

export const assessmentFilterSchema = z.object({
  search: optionalString,
  control: optionalString,
  assessor: optionalString,
  status: z.preprocess(emptyToUndefined, z.enum(["DRAFT", "IN_PROGRESS", "SUBMITTED", "APPROVED", "REJECTED"]).optional()),
  result: z.preprocess(emptyToUndefined, z.enum(["NOT_ASSESSED", "SATISFACTORY", "NEEDS_IMPROVEMENT", "UNSATISFACTORY"]).optional()),
  overdueReview: z.preprocess(emptyToUndefined, z.enum(["true"]).optional()),
  hasFindings: z.preprocess(emptyToUndefined, z.enum(["true"]).optional()),
});

export type ObligationFilters = z.infer<typeof obligationFilterSchema>;
export type ControlFilters = z.infer<typeof controlFilterSchema>;
export type EvidenceFilters = z.infer<typeof evidenceFilterSchema>;
export type AssessmentFilters = z.infer<typeof assessmentFilterSchema>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseObligationFilters(params: Record<string, string | string[] | undefined>) {
  return obligationFilterSchema.parse({ search: first(params.search), domain: first(params.domain), priority: first(params.priority), status: first(params.status), owner: first(params.owner), linked: first(params.linked) });
}

export function parseControlFilters(params: Record<string, string | string[] | undefined>) {
  return controlFilterSchema.parse({ search: first(params.search), owner: first(params.owner), controlType: first(params.controlType), operationType: first(params.operationType), frequency: first(params.frequency), status: first(params.status), effectiveness: first(params.effectiveness) });
}

export function parseEvidenceFilters(params: Record<string, string | string[] | undefined>) {
  return evidenceFilterSchema.parse({ search: first(params.search), control: first(params.control), owner: first(params.owner), status: first(params.status), health: first(params.health) });
}

export function parseAssessmentFilters(params: Record<string, string | string[] | undefined>) {
  return assessmentFilterSchema.parse({ search: first(params.search), control: first(params.control), assessor: first(params.assessor), status: first(params.status), result: first(params.result), overdueReview: first(params.overdueReview), hasFindings: first(params.hasFindings) });
}
