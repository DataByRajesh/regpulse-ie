"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrisma } from "./prisma";
import { acceptGapRisk, changeGapStatus, changeRemediationAction, createEvidenceRequest, createGap, createRemediationAction, decideAssessment, decideEvidence, linkGapEvidence, progressIncident, reviewGapClosure, startAssessment, startEvidenceReview, submitAssessment, submitEvidence, submitGapClosure } from "./workflow-services";

const value = (formData: FormData, key: string) => String(formData.get(key) ?? "");
const optionalDate = (formData: FormData, key: string) => value(formData, key) ? new Date(value(formData, key)) : undefined;

export async function createEvidenceRequestAction(formData: FormData) {
  const result = await createEvidenceRequest(getPrisma(), { controlId: value(formData, "controlId"), requirementId: value(formData, "requirementId"), ownerId: value(formData, "ownerId"), requestedById: value(formData, "requestedById"), dueDate: new Date(value(formData, "dueDate")), validityEndDate: optionalDate(formData, "validityEndDate"), requestDescription: value(formData, "requestDescription") });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/controls/${value(formData, "controlId")}`);
  redirect(`/evidence/${result.id}`);
}

export async function submitEvidenceAction(formData: FormData) {
  const result = await submitEvidence(getPrisma(), { requestId: value(formData, "requestId"), title: value(formData, "title"), description: value(formData, "description"), sourceReference: value(formData, "sourceReference"), evidenceDate: new Date(value(formData, "evidenceDate")), submittedById: value(formData, "submittedById"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function startEvidenceReviewAction(formData: FormData) {
  const result = await startEvidenceReview(getPrisma(), value(formData, "requestId"), value(formData, "reviewerId"), new Date(value(formData, "expectedUpdatedAt")));
  if (!result.ok) throw new Error(result.error);
  revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function decideEvidenceAction(formData: FormData) {
  const result = await decideEvidence(getPrisma(), { requestId: value(formData, "requestId"), reviewerId: value(formData, "reviewerId"), decision: value(formData, "decision") as "APPROVE" | "REJECT", reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function startAssessmentAction(formData: FormData) {
  const result = await startAssessment(getPrisma(), { controlId: value(formData, "controlId"), assessorId: value(formData, "assessorId"), actingUserId: value(formData, "actingUserId"), assessmentPeriodStart: new Date(value(formData, "assessmentPeriodStart")), assessmentPeriodEnd: new Date(value(formData, "assessmentPeriodEnd")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/controls/${value(formData, "controlId")}`);
  redirect(`/assessments/${result.id}`);
}

export async function submitAssessmentAction(formData: FormData) {
  const result = await submitAssessment(getPrisma(), { assessmentId: value(formData, "assessmentId"), submittedById: value(formData, "submittedById"), designEffectiveness: value(formData, "designEffectiveness"), operatingEffectiveness: value(formData, "operatingEffectiveness"), findingsSummary: value(formData, "findingsSummary"), managementResponse: value(formData, "managementResponse"), nextReviewDate: new Date(value(formData, "nextReviewDate")), evidenceSubmissionId: value(formData, "evidenceSubmissionId"), findingTitle: value(formData, "findingTitle"), findingDescription: value(formData, "findingDescription"), findingSeverity: value(formData, "findingSeverity"), findingRecommendation: value(formData, "findingRecommendation"), findingOwnerId: value(formData, "findingOwnerId"), findingTargetDate: optionalDate(formData, "findingTargetDate"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/assessments/${value(formData, "assessmentId")}`);
}

export async function decideAssessmentAction(formData: FormData) {
  const result = await decideAssessment(getPrisma(), { assessmentId: value(formData, "assessmentId"), approverId: value(formData, "approverId"), decision: value(formData, "decision") as "APPROVE" | "REJECT", reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/assessments/${value(formData, "assessmentId")}`);
}

export async function createGapAction(formData: FormData) {
  const result = await createGap(getPrisma(), { title: value(formData, "title"), description: value(formData, "description"), sourceType: value(formData, "sourceType") as any, sourceAssessmentId: value(formData, "sourceAssessmentId") || undefined, sourceFindingId: value(formData, "sourceFindingId") || undefined, sourceEvidenceRequestId: value(formData, "sourceEvidenceRequestId") || undefined, sourceIncidentId: value(formData, "sourceIncidentId") || undefined, sourceThirdPartyServiceId: value(formData, "sourceThirdPartyServiceId") || undefined, obligationId: value(formData, "obligationId") || undefined, controlId: value(formData, "controlId") || undefined, riskSeverity: value(formData, "riskSeverity") as any, businessImpact: value(formData, "businessImpact"), ownerId: value(formData, "ownerId"), identifiedById: value(formData, "identifiedById"), targetDate: new Date(value(formData, "targetDate")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath("/dashboard");
  redirect(`/gaps/${result.id}`);
}

export async function createRemediationActionAction(formData: FormData) {
  const result = await createRemediationAction(getPrisma(), { gapId: value(formData, "gapId"), title: value(formData, "title"), description: value(formData, "description"), ownerId: value(formData, "ownerId"), priority: value(formData, "priority") as any, targetDate: new Date(value(formData, "targetDate")), createdById: value(formData, "createdById") });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function changeRemediationActionAction(formData: FormData) {
  const result = await changeRemediationAction(getPrisma(), { actionId: value(formData, "actionId"), status: value(formData, "status") as any, completionSummary: value(formData, "completionSummary"), cancellationReason: value(formData, "cancellationReason"), actingUserId: value(formData, "actingUserId"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${result.id}`);
}

export async function changeGapStatusAction(formData: FormData) {
  const result = await changeGapStatus(getPrisma(), { gapId: value(formData, "gapId"), status: value(formData, "status") as any, actingUserId: value(formData, "actingUserId"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function linkGapEvidenceAction(formData: FormData) {
  const result = await linkGapEvidence(getPrisma(), { gapId: value(formData, "gapId"), evidenceSubmissionId: value(formData, "evidenceSubmissionId"), linkageRationale: value(formData, "linkageRationale"), actingUserId: value(formData, "actingUserId") });
  if (!result.ok) throw new Error(result.error);
  revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function submitGapClosureAction(formData: FormData) {
  const result = await submitGapClosure(getPrisma(), { gapId: value(formData, "gapId"), closureSummary: value(formData, "closureSummary"), submittedById: value(formData, "submittedById"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function reviewGapClosureAction(formData: FormData) {
  const result = await reviewGapClosure(getPrisma(), { gapId: value(formData, "gapId"), reviewerId: value(formData, "reviewerId"), decision: value(formData, "decision") as any, reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function acceptGapRiskAction(formData: FormData) {
  const result = await acceptGapRisk(getPrisma(), { gapId: value(formData, "gapId"), acceptedRiskReason: value(formData, "acceptedRiskReason"), acceptedRiskById: value(formData, "acceptedRiskById"), riskReviewDate: new Date(value(formData, "riskReviewDate")), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function progressIncidentAction(formData: FormData) {
  const result = await progressIncident(getPrisma(), { incidentId: value(formData, "incidentId"), nextStatus: value(formData, "nextStatus") as any, actingUserId: value(formData, "actingUserId"), rootCauseCategory: value(formData, "rootCauseCategory"), rootCauseSummary: value(formData, "rootCauseSummary"), reportingAssessment: value(formData, "reportingAssessment"), reportingRationale: value(formData, "reportingRationale"), justification: value(formData, "justification"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/incidents"); revalidatePath(`/incidents/${value(formData, "incidentId")}`);
}
