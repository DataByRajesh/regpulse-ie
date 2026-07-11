"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrisma } from "./prisma";
import { createEvidenceRequest, decideAssessment, decideEvidence, startAssessment, startEvidenceReview, submitAssessment, submitEvidence } from "./workflow-services";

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
