"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrisma } from "./prisma";
import { requirePermission } from "./auth";
import { enforceMutationRateLimit } from "./rate-limit";
import { logEvent } from "./logging";
import { storeEvidenceFile } from "./storage";
import { acceptGapRisk, changeGapStatus, changeRemediationAction, createEvidenceRequest, createGap, createRemediationAction, decideAssessment, decideEvidence, linkGapEvidence, progressIncident, reviewGapClosure, startAssessment, startEvidenceReview, submitAssessment, submitEvidence, submitGapClosure } from "./workflow-services";

const value = (formData: FormData, key: string) => String(formData.get(key) ?? "");
const optionalDate = (formData: FormData, key: string) => value(formData, key) ? new Date(value(formData, key)) : undefined;

async function actor(permission: Parameters<typeof requirePermission>[0], action: string) {
  const user = await requirePermission(permission);
  enforceMutationRateLimit(user, action);
  logEvent("info", "mutation.authorized", { action, actorId: user.id, role: user.role });
  return user;
}

export async function createEvidenceRequestAction(formData: FormData) {
  const user = await actor("evidence:request", "createEvidenceRequest");
  const result = await createEvidenceRequest(getPrisma(), { controlId: value(formData, "controlId"), requirementId: value(formData, "requirementId"), ownerId: value(formData, "ownerId"), requestedById: user.id, dueDate: new Date(value(formData, "dueDate")), validityEndDate: optionalDate(formData, "validityEndDate"), requestDescription: value(formData, "requestDescription") });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/controls/${value(formData, "controlId")}`);
  redirect(`/evidence/${result.id}`);
}

export async function submitEvidenceAction(formData: FormData) {
  const user = await actor("evidence:submit", "submitEvidence");
  const result = await submitEvidence(getPrisma(), { requestId: value(formData, "requestId"), title: value(formData, "title"), description: value(formData, "description"), sourceReference: value(formData, "sourceReference"), evidenceDate: new Date(value(formData, "evidenceDate")), submittedById: user.id, expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function uploadEvidenceFileAction(formData: FormData) {
  const user = await actor("evidence:submit", "uploadEvidenceFile");
  const submissionId = value(formData, "submissionId");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Choose an evidence file to upload.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Evidence files are limited to 5 MB in the demo environment.");
  const stored = await storeEvidenceFile(file, submissionId);
  await (getPrisma() as any).evidenceFile.create({ data: { id: randomUUID(), submissionId, uploadedById: user.id, ...stored } });
  logEvent("info", "evidence.file_stored", { actorId: user.id, submissionId, adapter: stored.storageAdapter, bytes: stored.fileSize });
  revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function startEvidenceReviewAction(formData: FormData) {
  const user = await actor("evidence:review", "startEvidenceReview");
  const result = await startEvidenceReview(getPrisma(), value(formData, "requestId"), user.id, new Date(value(formData, "expectedUpdatedAt")));
  if (!result.ok) throw new Error(result.error);
  revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function decideEvidenceAction(formData: FormData) {
  const user = await actor("evidence:review", "decideEvidence");
  const result = await decideEvidence(getPrisma(), { requestId: value(formData, "requestId"), reviewerId: user.id, decision: value(formData, "decision") as "APPROVE" | "REJECT", reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/evidence"); revalidatePath(`/evidence/${value(formData, "requestId")}`);
}

export async function startAssessmentAction(formData: FormData) {
  const user = await actor("assessment:start", "startAssessment");
  const result = await startAssessment(getPrisma(), { controlId: value(formData, "controlId"), assessorId: value(formData, "assessorId") || user.id, actingUserId: user.id, assessmentPeriodStart: new Date(value(formData, "assessmentPeriodStart")), assessmentPeriodEnd: new Date(value(formData, "assessmentPeriodEnd")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/controls/${value(formData, "controlId")}`);
  redirect(`/assessments/${result.id}`);
}

export async function submitAssessmentAction(formData: FormData) {
  const user = await actor("assessment:submit", "submitAssessment");
  const result = await submitAssessment(getPrisma(), { assessmentId: value(formData, "assessmentId"), submittedById: user.id, designEffectiveness: value(formData, "designEffectiveness"), operatingEffectiveness: value(formData, "operatingEffectiveness"), findingsSummary: value(formData, "findingsSummary"), managementResponse: value(formData, "managementResponse"), nextReviewDate: new Date(value(formData, "nextReviewDate")), evidenceSubmissionId: value(formData, "evidenceSubmissionId"), findingTitle: value(formData, "findingTitle"), findingDescription: value(formData, "findingDescription"), findingSeverity: value(formData, "findingSeverity"), findingRecommendation: value(formData, "findingRecommendation"), findingOwnerId: value(formData, "findingOwnerId"), findingTargetDate: optionalDate(formData, "findingTargetDate"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/assessments/${value(formData, "assessmentId")}`);
}

export async function decideAssessmentAction(formData: FormData) {
  const user = await actor("assessment:review", "decideAssessment");
  const result = await decideAssessment(getPrisma(), { assessmentId: value(formData, "assessmentId"), approverId: user.id, decision: value(formData, "decision") as "APPROVE" | "REJECT", reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/assessments"); revalidatePath(`/assessments/${value(formData, "assessmentId")}`);
}

export async function createGapAction(formData: FormData) {
  const user = await actor(value(formData, "sourceType") === "THIRD_PARTY_REVIEW" ? "third-party:write" : "gap:write", "createGap");
  const result = await createGap(getPrisma(), { title: value(formData, "title"), description: value(formData, "description"), sourceType: value(formData, "sourceType") as any, sourceAssessmentId: value(formData, "sourceAssessmentId") || undefined, sourceFindingId: value(formData, "sourceFindingId") || undefined, sourceEvidenceRequestId: value(formData, "sourceEvidenceRequestId") || undefined, sourceIncidentId: value(formData, "sourceIncidentId") || undefined, sourceThirdPartyServiceId: value(formData, "sourceThirdPartyServiceId") || undefined, obligationId: value(formData, "obligationId") || undefined, controlId: value(formData, "controlId") || undefined, riskSeverity: value(formData, "riskSeverity") as any, businessImpact: value(formData, "businessImpact"), ownerId: value(formData, "ownerId"), identifiedById: user.id, targetDate: new Date(value(formData, "targetDate")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath("/dashboard");
  redirect(`/gaps/${result.id}`);
}

export async function createRemediationActionAction(formData: FormData) {
  const user = await actor("gap:write", "createRemediationAction");
  const result = await createRemediationAction(getPrisma(), { gapId: value(formData, "gapId"), title: value(formData, "title"), description: value(formData, "description"), ownerId: value(formData, "ownerId"), priority: value(formData, "priority") as any, targetDate: new Date(value(formData, "targetDate")), createdById: user.id });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function changeRemediationActionAction(formData: FormData) {
  const user = await actor("gap:write", "changeRemediationAction");
  const result = await changeRemediationAction(getPrisma(), { actionId: value(formData, "actionId"), status: value(formData, "status") as any, completionSummary: value(formData, "completionSummary"), cancellationReason: value(formData, "cancellationReason"), actingUserId: user.id, expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${result.id}`);
}

export async function changeGapStatusAction(formData: FormData) {
  const user = await actor("gap:write", "changeGapStatus");
  const result = await changeGapStatus(getPrisma(), { gapId: value(formData, "gapId"), status: value(formData, "status") as any, actingUserId: user.id, expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function linkGapEvidenceAction(formData: FormData) {
  const user = await actor("gap:write", "linkGapEvidence");
  const result = await linkGapEvidence(getPrisma(), { gapId: value(formData, "gapId"), evidenceSubmissionId: value(formData, "evidenceSubmissionId"), linkageRationale: value(formData, "linkageRationale"), actingUserId: user.id });
  if (!result.ok) throw new Error(result.error);
  revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function submitGapClosureAction(formData: FormData) {
  const user = await actor("gap:write", "submitGapClosure");
  const result = await submitGapClosure(getPrisma(), { gapId: value(formData, "gapId"), closureSummary: value(formData, "closureSummary"), submittedById: user.id, expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function reviewGapClosureAction(formData: FormData) {
  const user = await actor("gap:review", "reviewGapClosure");
  const result = await reviewGapClosure(getPrisma(), { gapId: value(formData, "gapId"), reviewerId: user.id, decision: value(formData, "decision") as any, reviewComment: value(formData, "reviewComment"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function acceptGapRiskAction(formData: FormData) {
  const user = await actor("gap:review", "acceptGapRisk");
  const result = await acceptGapRisk(getPrisma(), { gapId: value(formData, "gapId"), acceptedRiskReason: value(formData, "acceptedRiskReason"), acceptedRiskById: user.id, riskReviewDate: new Date(value(formData, "riskReviewDate")), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/gaps"); revalidatePath(`/gaps/${value(formData, "gapId")}`);
}

export async function progressIncidentAction(formData: FormData) {
  const user = await actor("incident:write", "progressIncident");
  const result = await progressIncident(getPrisma(), { incidentId: value(formData, "incidentId"), nextStatus: value(formData, "nextStatus") as any, actingUserId: user.id, rootCauseCategory: value(formData, "rootCauseCategory"), rootCauseSummary: value(formData, "rootCauseSummary"), reportingAssessment: value(formData, "reportingAssessment"), reportingRationale: value(formData, "reportingRationale"), justification: value(formData, "justification"), expectedUpdatedAt: new Date(value(formData, "expectedUpdatedAt")) });
  if (!result.ok) throw new Error(result.error);
  revalidatePath("/incidents"); revalidatePath(`/incidents/${value(formData, "incidentId")}`);
}