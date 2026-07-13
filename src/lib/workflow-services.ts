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



export const createGapSchema = z.object({ title: z.string().min(3), description: z.string().min(5), sourceType: z.enum(["CONTROL_ASSESSMENT", "ASSESSMENT_FINDING", "EVIDENCE_REVIEW", "ICT_INCIDENT", "THIRD_PARTY_REVIEW", "MANUAL"]), sourceAssessmentId: z.string().optional(), sourceFindingId: z.string().optional(), sourceEvidenceRequestId: z.string().optional(), sourceIncidentId: z.string().optional(), sourceThirdPartyServiceId: z.string().optional(), obligationId: z.string().optional(), controlId: z.string().optional(), riskSeverity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]), businessImpact: z.string().min(5), ownerId: z.string(), identifiedById: z.string(), targetDate: z.coerce.date() });
export const createRemediationActionSchema = z.object({ gapId: z.string(), title: z.string().min(3), description: z.string().min(5), ownerId: z.string(), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]), targetDate: z.coerce.date(), createdById: z.string() });
export const changeRemediationSchema = z.object({ actionId: z.string(), status: z.enum(["NOT_STARTED", "IN_PROGRESS", "BLOCKED", "COMPLETED", "CANCELLED"]), completionSummary: z.string().optional().default(""), cancellationReason: z.string().optional().default(""), actingUserId: z.string(), expectedUpdatedAt: z.coerce.date() });
export const changeGapStatusSchema = z.object({ gapId: z.string(), status: z.enum(["PLANNED", "IN_PROGRESS", "AWAITING_EVIDENCE"]), actingUserId: z.string(), expectedUpdatedAt: z.coerce.date() });
export const linkGapEvidenceSchema = z.object({ gapId: z.string(), evidenceSubmissionId: z.string(), linkageRationale: z.string().min(5), actingUserId: z.string() });
export const submitGapClosureSchema = z.object({ gapId: z.string(), closureSummary: z.string().min(8), submittedById: z.string(), expectedUpdatedAt: z.coerce.date() });
export const reviewGapClosureSchema = z.object({ gapId: z.string(), reviewerId: z.string(), decision: z.enum(["APPROVE_CLOSURE", "REJECT_CLOSURE"]), reviewComment: z.string().optional().default(""), expectedUpdatedAt: z.coerce.date() });
export const acceptGapRiskSchema = z.object({ gapId: z.string(), acceptedRiskReason: z.string().min(8), acceptedRiskById: z.string(), riskReviewDate: z.coerce.date(), expectedUpdatedAt: z.coerce.date() });
export const progressIncidentSchema = z.object({ incidentId: z.string(), nextStatus: z.enum(["TRIAGED", "INVESTIGATING", "CONTAINED", "RECOVERED", "CLOSED"]), actingUserId: z.string(), rootCauseCategory: z.string().optional(), rootCauseSummary: z.string().optional(), reportingAssessment: z.string().optional(), reportingRationale: z.string().optional(), justification: z.string().optional().default(""), expectedUpdatedAt: z.coerce.date() });

async function approvedEvidenceCountForGap(db: any, gapId: string) {
  const links = await db.gapEvidenceLink.findMany({ where: { gapId } });
  if (!links.length) return 0;
  const submissions = await db.evidenceSubmission.findMany({ where: { id: { in: links.map((link: { evidenceSubmissionId: string }) => link.evidenceSubmissionId) } }, include: { request: true } });
  return submissions.filter((submission: any) => submission.request.status === "APPROVED").length;
}

export async function createGap(prisma: PrismaClient, input: z.infer<typeof createGapSchema>) {
  const data = createGapSchema.parse(input); const db = prisma as any;
  const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
  if (!owner?.active) return { ok: false as const, error: "Owner must be an active demo user." };
  const active = await db.complianceGap.findMany({ where: { sourceType: data.sourceType } });
  const duplicate = active.some((gap: any) => !["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(gap.status) && ((data.sourceAssessmentId && gap.sourceAssessmentId === data.sourceAssessmentId) || (data.sourceFindingId && gap.sourceFindingId === data.sourceFindingId) || (data.sourceEvidenceRequestId && gap.sourceEvidenceRequestId === data.sourceEvidenceRequestId) || (data.sourceIncidentId && gap.sourceIncidentId === data.sourceIncidentId) || (data.sourceThirdPartyServiceId && gap.sourceThirdPartyServiceId === data.sourceThirdPartyServiceId)));
  if (duplicate) return { ok: false as const, error: "An active gap already exists for this source." };
  const created = await prisma.$transaction(async (tx) => {
    const t = tx as any;
    const row = await t.complianceGap.create({ data: { id: randomUUID(), gapReference: ref("GAP"), ...data, status: "OPEN", identifiedAt: now(), createdAt: now(), updatedAt: now() } });
    await t.auditEvent.create({ data: audit("ComplianceGap", row.id, "Gap created", data.identifiedById, `Gap ${row.gapReference} created from ${data.sourceType}.`) });
    return row;
  });
  return { ok: true as const, id: created.id };
}

export async function createRemediationAction(prisma: PrismaClient, input: z.infer<typeof createRemediationActionSchema>) {
  const data = createRemediationActionSchema.parse(input); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id: data.gapId } });
  if (!gap || ["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(gap.status)) return { ok: false as const, error: "Gap is not open for remediation." };
  const row = await prisma.$transaction(async (tx) => { const t = tx as any; const created = await t.remediationAction.create({ data: { id: randomUUID(), actionReference: ref("ACT"), ...data, status: "NOT_STARTED", mandatory: true, createdAt: now(), updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", data.gapId, "Remediation added", data.createdById, `Remediation action ${created.actionReference} added.`) }); return created; });
  return { ok: true as const, id: row.id };
}

export async function changeRemediationAction(prisma: PrismaClient, input: z.infer<typeof changeRemediationSchema>) {
  const data = changeRemediationSchema.parse(input); const db = prisma as any;
  const action = await db.remediationAction.findUnique({ where: { id: data.actionId } });
  if (!action) return { ok: false as const, error: "Remediation action not found." };
  if (action.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This action changed. Refresh and try again." };
  if (data.status === "COMPLETED" && !data.completionSummary.trim()) return { ok: false as const, error: "Completion summary is required." };
  if (data.status === "CANCELLED" && !data.cancellationReason.trim()) return { ok: false as const, error: "Cancellation reason is required." };
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.remediationAction.update({ where: { id: action.id }, data: { status: data.status, startedAt: data.status === "IN_PROGRESS" ? now() : action.startedAt, completedAt: data.status === "COMPLETED" ? now() : action.completedAt, completionSummary: data.completionSummary || action.completionSummary, cancellationReason: data.cancellationReason || action.cancellationReason, updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", action.gapId, "Remediation changed", data.actingUserId, `Remediation action ${action.actionReference} moved to ${data.status}.`) }); });
  return { ok: true as const, id: action.gapId };
}

export async function changeGapStatus(prisma: PrismaClient, input: z.infer<typeof changeGapStatusSchema>) {
  const data = changeGapStatusSchema.parse(input); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id: data.gapId } });
  if (!gap) return { ok: false as const, error: "Gap not found." };
  if (gap.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This gap changed. Refresh and try again." };
  const actions = await db.remediationAction.findMany({ where: { gapId: gap.id } });
  if (data.status === "PLANNED" && actions.length === 0) return { ok: false as const, error: "Add at least one remediation action before planning." };
  if (data.status === "AWAITING_EVIDENCE" && !actions.every((action: any) => ["COMPLETED", "CANCELLED"].includes(action.status))) return { ok: false as const, error: "Mandatory remediation actions must be completed or cancelled." };
  try { const { assertGapTransition } = await import("./gap-rules"); assertGapTransition(gap.status, data.status); } catch (error) { return { ok: false as const, error: (error as Error).message }; }
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.complianceGap.update({ where: { id: gap.id }, data: { status: data.status, updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", gap.id, "Status changed", data.actingUserId, `Gap moved from ${gap.status} to ${data.status}.`) }); });
  return { ok: true as const, id: gap.id };
}

export async function linkGapEvidence(prisma: PrismaClient, input: z.infer<typeof linkGapEvidenceSchema>) {
  const data = linkGapEvidenceSchema.parse(input); const db = prisma as any;
  const submission = await db.evidenceSubmission.findUnique({ where: { id: data.evidenceSubmissionId }, include: { request: true } });
  if (!submission || submission.request.status !== "APPROVED") return { ok: false as const, error: "Only approved evidence can be linked to closure." };
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.gapEvidenceLink.upsert({ where: { gapId_evidenceSubmissionId: { gapId: data.gapId, evidenceSubmissionId: data.evidenceSubmissionId } }, create: { id: randomUUID(), ...data, createdAt: now() }, update: { linkageRationale: data.linkageRationale } }); await t.auditEvent.create({ data: audit("ComplianceGap", data.gapId, "Evidence linked", data.actingUserId, "Approved evidence linked to gap.") }); });
  return { ok: true as const, id: data.gapId };
}

export async function submitGapClosure(prisma: PrismaClient, input: z.infer<typeof submitGapClosureSchema>) {
  const data = submitGapClosureSchema.parse(input); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id: data.gapId } });
  if (!gap) return { ok: false as const, error: "Gap not found." };
  if (gap.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This gap changed. Refresh and try again." };
  const actions = await db.remediationAction.findMany({ where: { gapId: gap.id } }); const approvedEvidenceCount = await approvedEvidenceCountForGap(db, gap.id);
  const { canSubmitGapClosure } = await import("./gap-rules");
  if (!canSubmitGapClosure({ status: gap.status, closureSummary: data.closureSummary, remediationActions: actions, approvedEvidenceCount })) return { ok: false as const, error: "Closure is not ready: complete actions and link approved evidence first." };
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.complianceGap.update({ where: { id: gap.id }, data: { status: "READY_FOR_REVIEW", closureSubmittedById: data.submittedById, closureSubmittedAt: now(), closureSummary: data.closureSummary, updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", gap.id, "Closure submitted", data.submittedById, "Gap closure submitted for independent review.") }); });
  return { ok: true as const, id: gap.id };
}

export async function reviewGapClosure(prisma: PrismaClient, input: z.infer<typeof reviewGapClosureSchema>) {
  const data = reviewGapClosureSchema.parse(input); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id: data.gapId } });
  if (!gap) return { ok: false as const, error: "Gap not found." };
  if (gap.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This gap changed. Refresh and try again." };
  const { canReviewGapClosure } = await import("./gap-rules");
  if (!canReviewGapClosure(gap.status, data.reviewerId, gap.closureSubmittedById, data.decision, data.reviewComment)) return { ok: false as const, error: "Closure review requires an independent reviewer and rejection comments when rejected." };
  const nextStatus = data.decision === "APPROVE_CLOSURE" ? "CLOSED" : "IN_PROGRESS";
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.gapReview.create({ data: { id: randomUUID(), gapId: gap.id, reviewerId: data.reviewerId, decision: data.decision, reviewComment: data.reviewComment || "Approved.", reviewedAt: now(), createdAt: now() } }); await t.complianceGap.update({ where: { id: gap.id }, data: { status: nextStatus, closedById: nextStatus === "CLOSED" ? data.reviewerId : null, closedAt: nextStatus === "CLOSED" ? now() : null, updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", gap.id, nextStatus === "CLOSED" ? "Closure approved" : "Closure rejected", data.reviewerId, `Gap closure ${nextStatus === "CLOSED" ? "approved" : "rejected"}.`) }); });
  return { ok: true as const, id: gap.id };
}

export async function acceptGapRisk(prisma: PrismaClient, input: z.infer<typeof acceptGapRiskSchema>) {
  const data = acceptGapRiskSchema.parse(input); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id: data.gapId } });
  if (!gap) return { ok: false as const, error: "Gap not found." };
  if (gap.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This gap changed. Refresh and try again." };
  const { canAcceptRisk } = await import("./gap-rules");
  if (!canAcceptRisk(gap.status, data.acceptedRiskReason, data.riskReviewDate)) return { ok: false as const, error: "Accepted risk requires an eligible status, reason and review date." };
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.complianceGap.update({ where: { id: gap.id }, data: { status: "ACCEPTED_RISK", acceptedRiskReason: data.acceptedRiskReason, acceptedRiskById: data.acceptedRiskById, acceptedRiskAt: now(), riskReviewDate: data.riskReviewDate, updatedAt: now() } }); await t.auditEvent.create({ data: audit("ComplianceGap", gap.id, "Risk accepted", data.acceptedRiskById, "Residual risk accepted with review date.") }); });
  return { ok: true as const, id: gap.id };
}

export async function progressIncident(prisma: PrismaClient, input: z.infer<typeof progressIncidentSchema>) {
  const data = progressIncidentSchema.parse(input); const db = prisma as any;
  const incident = await db.iCTIncident.findUnique({ where: { id: data.incidentId } });
  if (!incident) return { ok: false as const, error: "Incident not found." };
  if (incident.updatedAt.getTime() !== data.expectedUpdatedAt.getTime()) return { ok: false as const, error: "This incident changed. Refresh and try again." };
  const { canTransitionIncident, canCloseIncident } = await import("./incident-rules");
  const actions = await db.incidentAction.findMany({ where: { incidentId: incident.id } });
  const nextData: Record<string, unknown> = { status: data.nextStatus, updatedAt: now() };
  if (data.nextStatus === "TRIAGED") nextData.triagedAt = now();
  if (data.nextStatus === "CONTAINED") nextData.containedAt = now();
  if (data.nextStatus === "RECOVERED") nextData.recoveredAt = now();
  if (data.rootCauseCategory) nextData.rootCauseCategory = data.rootCauseCategory;
  if (data.rootCauseSummary) nextData.rootCauseSummary = data.rootCauseSummary;
  if (data.reportingAssessment) nextData.reportingAssessment = data.reportingAssessment;
  if (data.reportingRationale) nextData.reportingRationale = data.reportingRationale;
  if (data.nextStatus === "CLOSED") {
    const merged = { ...incident, ...nextData } as any;
    if (!canCloseIncident({ status: incident.status, rootCauseCategory: String(merged.rootCauseCategory), rootCauseSummary: String(merged.rootCauseSummary), recoveredAt: merged.recoveredAt, reportingAssessment: String(merged.reportingAssessment), reportingRationale: String(merged.reportingRationale), actions })) return { ok: false as const, error: "Incident closure readiness is incomplete." };
    nextData.closedAt = now();
  } else if (!canTransitionIncident(incident.status, data.nextStatus, data.justification)) return { ok: false as const, error: `Invalid incident transition ${incident.status} -> ${data.nextStatus}.` };
  await prisma.$transaction(async (tx) => { const t = tx as any; await t.iCTIncident.update({ where: { id: incident.id }, data: nextData }); await t.auditEvent.create({ data: audit("ICTIncident", incident.id, data.nextStatus === "CLOSED" ? "Incident closed" : "Status changed", data.actingUserId, `Incident moved from ${incident.status} to ${data.nextStatus}.`) }); });
  return { ok: true as const, id: incident.id };
}
