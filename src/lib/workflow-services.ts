import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { PrismaClient } from "@prisma/client";
import { assertEvidenceTransition, canDecideEvidence, nextSubmissionVersion } from "./evidence-rules";
import { assertAssessmentTransition, calculateOverallResult, canApproveAssessment } from "./assessment-rules";

const DEMO_REFERENCE_NOW = new Date("2026-01-15T09:00:00.000Z");
const now = () => new Date(DEMO_REFERENCE_NOW);
const ref = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
const audit = (entityType: string, entityId: string, action: string, actorId: string, summary: string) => ({ id: randomUUID(), entityType, entityId, action, actorId, summary, createdAt: now() });

export const createEvidenceRequestSchema = z.object({ controlId: z.string(), requirementId: z.string(), ownerId: z.string(), requestedById: z.string(), dueDate: z.coerce.date(), validityEndDate: z.coerce.date().optional(), requestDescription: z.string().min(5), expectedUpdatedAt: z.coerce.date().optional() });
export const submitEvidenceSchema = z.object({ requestId: z.string(), title: z.string().min(3), description: z.string().min(5), sourceReference: z.string().min(2), evidenceDate: z.coerce.date(), submittedById: z.string(), expectedUpdatedAt: z.coerce.date() });
export const reviewEvidenceSchema = z.object({ requestId: z.string(), reviewerId: z.string(), decision: z.enum(["APPROVE", "REJECT"]), reviewComment: z.string().optional().default(""), expectedUpdatedAt: z.coerce.date() });
export const startAssessmentSchema = z.object({ controlId: z.string(), assessorId: z.string(), actingUserId: z.string(), assessmentPeriodStart: z.coerce.date(), assessmentPeriodEnd: z.coerce.date() });
export const updateAssessmentSchema = z.object({ assessmentId: z.string(), submittedById: z.string(), designEffectiveness: z.string(), operatingEffectiveness: z.string(), findingsSummary: z.string(), managementResponse: z.string(), nextReviewDate: z.coerce.date(), evidenceSubmissionId: z.string(), findingTitle: z.string().optional(), findingDescription: z.string().optional(), findingSeverity: z.string().optional(), findingRecommendation: z.string().optional(), findingOwnerId: z.string().optional(), findingTargetDate: z.coerce.date().optional(), expectedUpdatedAt: z.coerce.date() });
export const approveAssessmentSchema = z.object({ assessmentId: z.string(), approverId: z.string(), decision: z.enum(["APPROVE", "REJECT"]), reviewComment: z.string().optional().default(""), expectedUpdatedAt: z.coerce.date() });

export async function createEvidenceRequest(prisma: PrismaClient, input: z.infer<typeof createEvidenceRequestSchema>) {
  const data = createEvidenceRequestSchema.parse(input);
  const requirement = await prisma.evidenceRequirement.findUnique({ where: { id: data.requirementId } });
  if (!requirement || requirement.controlId !== data.controlId) return { ok: false as const, error: "Requirement must belong to the selected control." };
  const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
  if (!owner?.active) return { ok: false as const, error: "Owner must be an active demo user." };
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.evidenceRequest.create({ data: { id: randomUUID(), requestReference: ref("EVREQ"), requirementId: data.requirementId, controlId: data.controlId, ownerId: data.ownerId, requestedById: data.requestedById, status: "REQUESTED", requestDescription: data.requestDescription, dueDate: data.dueDate, validityEndDate: data.validityEndDate, requestedAt: now(), createdAt: now(), updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("EvidenceRequest", row.id, "Evidence requested", data.requestedById, `Evidence request ${row.requestReference} created and assigned.`) });
    return row;
  });
  return { ok: true as const, id: created.id };
}

export async function submitEvidence(prisma: PrismaClient, input: z.infer<typeof submitEvidenceSchema>) {
  const data = submitEvidenceSchema.parse(input);
  const request = await prisma.evidenceRequest.findUnique({ where: { id: data.requestId }, include: { submissions: true } });
  if (!request) return { ok: false as const, error: "Evidence request not found." };
  if (request.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This evidence request changed. Refresh and try again." };
  try { assertEvidenceTransition(request.status, "SUBMITTED"); } catch (error) { return { ok: false as const, error: (error as Error).message }; }
  const version = nextSubmissionVersion(request.submissions);
  const submission = await prisma.$transaction(async (tx) => {
    const row = await tx.evidenceSubmission.create({ data: { id: randomUUID(), requestId: request.id, submissionVersion: version, title: data.title, description: data.description, sourceReference: data.sourceReference, evidenceDate: data.evidenceDate, submittedById: data.submittedById, submittedAt: now(), supersedesSubmissionId: request.submissions.sort((a, b) => b.submissionVersion - a.submissionVersion)[0]?.id, createdAt: now(), updatedAt: now() } });
    await tx.evidenceRequest.update({ where: { id: request.id }, data: { status: "SUBMITTED", submittedAt: now(), updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("EvidenceRequest", request.id, version === 1 ? "Evidence submitted" : "Evidence resubmitted", data.submittedById, `Submission version ${version} recorded.`) });
    return row;
  });
  return { ok: true as const, id: submission.id };
}

export async function startEvidenceReview(prisma: PrismaClient, requestId: string, reviewerId: string, expectedUpdatedAt: Date) {
  const request = await prisma.evidenceRequest.findUnique({ where: { id: requestId } });
  if (!request) return { ok: false as const, error: "Evidence request not found." };
  if (request.updatedAt.getTime() !== expectedUpdatedAt.getTime()) return { ok: false as const, error: "This evidence request changed. Refresh and try again." };
  try { assertEvidenceTransition(request.status, "UNDER_REVIEW"); } catch (error) { return { ok: false as const, error: (error as Error).message }; }
  await prisma.$transaction([prisma.evidenceRequest.update({ where: { id: requestId }, data: { status: "UNDER_REVIEW", reviewedAt: now(), updatedAt: now() } }), prisma.auditEvent.create({ data: audit("EvidenceRequest", requestId, "Evidence review started", reviewerId, "Evidence moved under review.") })]);
  return { ok: true as const, id: requestId };
}

export async function decideEvidence(prisma: PrismaClient, input: z.infer<typeof reviewEvidenceSchema>) {
  const data = reviewEvidenceSchema.parse(input);
  const request = await prisma.evidenceRequest.findUnique({ where: { id: data.requestId }, include: { submissions: { orderBy: { submissionVersion: "desc" } } } });
  if (!request || !request.submissions[0]) return { ok: false as const, error: "Evidence submission not found." };
  if (request.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This evidence request changed. Refresh and try again." };
  const latest = request.submissions[0];
  if (!canDecideEvidence(request.status, data.reviewerId, latest.submittedById, data.decision, data.reviewComment)) return { ok: false as const, error: "Evidence decision is not ready or reviewer is not independent." };
  const nextStatus = data.decision === "APPROVE" ? "APPROVED" : "REJECTED";
  try { assertEvidenceTransition(request.status, nextStatus); } catch (error) { return { ok: false as const, error: (error as Error).message }; }
  await prisma.$transaction(async (tx) => {
    await tx.evidenceReview.create({ data: { id: randomUUID(), submissionId: latest.id, reviewerId: data.reviewerId, decision: data.decision, reviewComment: data.reviewComment, reviewedAt: now(), createdAt: now() } });
    await tx.evidenceRequest.update({ where: { id: request.id }, data: { status: nextStatus, reviewedAt: now(), approvedAt: nextStatus === "APPROVED" ? now() : null, rejectedAt: nextStatus === "REJECTED" ? now() : null, updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("EvidenceRequest", request.id, nextStatus === "APPROVED" ? "Evidence approved" : "Evidence rejected", data.reviewerId, `Submission version ${latest.submissionVersion} ${nextStatus.toLowerCase()}.`) });
  });
  return { ok: true as const, id: request.id };
}

export async function startAssessment(prisma: PrismaClient, input: z.infer<typeof startAssessmentSchema>) {
  const data = startAssessmentSchema.parse(input);
  const control = await prisma.control.findUnique({ where: { id: data.controlId }, include: { assessments: true } });
  if (!control || !["ACTIVE", "UNDER_REVIEW"].includes(control.status)) return { ok: false as const, error: "Control must be active or under review." };
  const duplicate = control.assessments.some((item) => ["DRAFT", "IN_PROGRESS"].includes(item.status) && item.assessmentPeriodStart.getTime() === data.assessmentPeriodStart.getTime() && item.assessmentPeriodEnd.getTime() === data.assessmentPeriodEnd.getTime());
  if (duplicate) return { ok: false as const, error: "An active assessment already exists for this period." };
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.controlAssessment.create({ data: { id: randomUUID(), controlId: control.id, assessmentReference: ref("ASSESS"), assessmentDate: now(), assessmentPeriodStart: data.assessmentPeriodStart, assessmentPeriodEnd: data.assessmentPeriodEnd, assessorId: data.assessorId, status: "IN_PROGRESS", startedById: data.actingUserId, startedAt: now(), designEffectiveness: "NOT_ASSESSED", operatingEffectiveness: "NOT_ASSESSED", overallResult: "NOT_ASSESSED", findingsSummary: "", managementResponse: "", nextReviewDate: new Date(data.assessmentPeriodEnd.getTime() + 90 * 24 * 60 * 60 * 1000), createdAt: now(), updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("ControlAssessment", created.id, "Assessment started", data.actingUserId, `Assessment ${created.assessmentReference} started.`) });
    return created;
  });
  return { ok: true as const, id: row.id };
}

export async function submitAssessment(prisma: PrismaClient, input: z.infer<typeof updateAssessmentSchema>) {
  const data = updateAssessmentSchema.parse(input);
  const assessment = await prisma.controlAssessment.findUnique({ where: { id: data.assessmentId }, include: { findings: true, evidenceLinks: true } });
  if (!assessment) return { ok: false as const, error: "Assessment not found." };
  if (assessment.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This assessment changed. Refresh and try again." };
  try { if (assessment.status === "DRAFT") assertAssessmentTransition("DRAFT", "IN_PROGRESS"); assertAssessmentTransition("IN_PROGRESS", "SUBMITTED"); } catch (error) { return { ok: false as const, error: (error as Error).message }; }
  const selectedSubmission = data.evidenceSubmissionId ? await prisma.evidenceSubmission.findUnique({ where: { id: data.evidenceSubmissionId }, include: { request: true } }) : null;
  const fallbackSubmission = selectedSubmission ?? await prisma.evidenceSubmission.findFirst({ where: { request: { controlId: assessment.controlId, status: "APPROVED", OR: [{ validityEndDate: null }, { validityEndDate: { gte: now() } }] } }, include: { request: true }, orderBy: { submittedAt: "desc" } });
  const submission = fallbackSubmission;
  if (!submission || submission.request.status !== "APPROVED" || (submission.request.validityEndDate && submission.request.validityEndDate < now())) return { ok: false as const, error: "Only current approved evidence can be linked." };
  const nextResult = calculateOverallResult({ design: data.designEffectiveness, operation: data.operatingEffectiveness, hasApprovedEvidence: true, findings: data.findingTitle ? [{ severity: data.findingSeverity ?? "LOW", status: "OPEN" }] : assessment.findings });
  await prisma.$transaction(async (tx) => {
    await tx.controlAssessment.update({ where: { id: assessment.id }, data: { status: "SUBMITTED", submittedById: data.submittedById, submittedAt: now(), designEffectiveness: data.designEffectiveness, operatingEffectiveness: data.operatingEffectiveness, overallResult: nextResult, findingsSummary: data.findingsSummary, managementResponse: data.managementResponse, nextReviewDate: data.nextReviewDate, updatedAt: now() } });
    await tx.assessmentEvidenceLink.upsert({ where: { assessmentId_submissionId: { assessmentId: assessment.id, submissionId: submission.id } }, create: { id: randomUUID(), assessmentId: assessment.id, submissionId: submission.id, linkageRationale: "Linked as approved Sprint 2 assessment evidence.", createdAt: now() }, update: {} });
    if (data.findingTitle) await tx.assessmentFinding.create({ data: { id: randomUUID(), assessmentId: assessment.id, findingReference: ref("FIND"), title: data.findingTitle, description: data.findingDescription ?? "Assessment finding recorded during Sprint 2 demo.", severity: data.findingSeverity ?? "LOW", recommendation: data.findingRecommendation ?? "Owner to review and document management response.", ownerId: data.findingOwnerId ?? assessment.assessorId, targetDate: data.findingTargetDate ?? data.nextReviewDate, status: "OPEN", createdAt: now(), updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("ControlAssessment", assessment.id, "Assessment submitted", data.submittedById, `Assessment submitted with result ${nextResult}.`) });
  });
  return { ok: true as const, id: assessment.id };
}

export async function decideAssessment(prisma: PrismaClient, input: z.infer<typeof approveAssessmentSchema>) {
  const data = approveAssessmentSchema.parse(input);
  const assessment = await prisma.controlAssessment.findUnique({ where: { id: data.assessmentId } });
  if (!assessment) return { ok: false as const, error: "Assessment not found." };
  if (assessment.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This assessment changed. Refresh and try again." };
  if (!canApproveAssessment(assessment.status, data.approverId, assessment.submittedById, data.reviewComment, data.decision)) return { ok: false as const, error: "Assessment decision is not ready or approver is not independent." };
  const nextStatus = data.decision === "APPROVE" ? "APPROVED" : "REJECTED";
  await prisma.$transaction(async (tx) => {
    await tx.controlAssessment.update({ where: { id: assessment.id }, data: { status: nextStatus, approvedById: data.decision === "APPROVE" ? data.approverId : null, approvedAt: data.decision === "APPROVE" ? now() : null, rejectedAt: data.decision === "REJECT" ? now() : null, updatedAt: now() } });
    await tx.auditEvent.create({ data: audit("ControlAssessment", assessment.id, data.decision === "APPROVE" ? "Assessment approved" : "Assessment rejected", data.approverId, `Assessment ${nextStatus.toLowerCase()}.`) });
  });
  return { ok: true as const, id: assessment.id };
}


