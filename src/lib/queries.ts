import type { Prisma } from "@prisma/client";
import { getPrisma } from "./prisma";
import { calculateDashboardSummary } from "./metrics";
import type { AssessmentFilters, ControlFilters, EvidenceFilters, ObligationFilters } from "./filters";
import { getEvidenceHealthState } from "./evidence-rules";

export const DEMO_NOW = new Date("2026-01-15T09:00:00.000Z");

export async function getReferenceData() {
  const prisma = getPrisma();
  const [domains, users, controls] = await Promise.all([
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.control.findMany({ orderBy: { controlReference: "asc" } }),
  ]);
  return { domains, users, controls };
}

export async function getDashboardData() {
  const prisma = getPrisma();
  const [obligations, controls, evidenceRequests, assessments, byDomain, byEffectiveness] = await Promise.all([
    prisma.regulatoryObligation.findMany({ include: { controlMappings: true } }),
    prisma.control.findMany({ include: { assessments: true } }),
    prisma.evidenceRequest.findMany(),
    prisma.controlAssessment.findMany({ include: { findings: true } }),
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { obligations: true } } } }),
    prisma.control.groupBy({ by: ["effectiveness"], _count: { _all: true } }),
  ]);
  const evidenceHealth = evidenceRequests.map((item) => getEvidenceHealthState(item, DEMO_NOW));
  return {
    summary: { ...calculateDashboardSummary(obligations, controls), openEvidenceRequests: evidenceRequests.filter((item) => !["APPROVED", "CANCELLED", "EXPIRED"].includes(item.status)).length, overdueEvidence: evidenceHealth.filter((item) => item === "OVERDUE").length, dueSoonEvidence: evidenceHealth.filter((item) => item === "DUE_SOON").length, evidenceUnderReview: evidenceRequests.filter((item) => ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)).length, rejectedEvidence: evidenceRequests.filter((item) => item.status === "REJECTED").length, approvedEvidence: evidenceRequests.filter((item) => item.status === "APPROVED").length, expiredEvidence: evidenceHealth.filter((item) => item === "EXPIRED").length, assessmentsInProgress: assessments.filter((item) => ["DRAFT", "IN_PROGRESS"].includes(item.status)).length, assessmentsAwaitingApproval: assessments.filter((item) => item.status === "SUBMITTED").length, controlsNeedingImprovement: assessments.filter((item) => item.overallResult === "NEEDS_IMPROVEMENT").length, unsatisfactoryControls: assessments.filter((item) => item.overallResult === "UNSATISFACTORY").length },
    byDomain: byDomain.map((domain) => ({ name: domain.name, obligations: domain._count.obligations })),
    byEffectiveness: byEffectiveness.map((item) => ({ name: item.effectiveness, controls: item._count._all })),
    byEvidenceHealth: Object.entries(evidenceHealth.reduce<Record<string, number>>((acc, item) => { acc[item] = (acc[item] ?? 0) + 1; return acc; }, {})).map(([name, requests]) => ({ name, requests })),
  };
}

export async function getObligations(filters: ObligationFilters) {
  const where: Prisma.RegulatoryObligationWhereInput = { domainId: filters.domain, priority: filters.priority, status: filters.status, ownerId: filters.owner, OR: filters.search ? [{ reference: { contains: filters.search } }, { title: { contains: filters.search } }, { requirementSummary: { contains: filters.search } }] : undefined };
  const rows = await getPrisma().regulatoryObligation.findMany({ where, orderBy: [{ priority: "desc" }, { reference: "asc" }], include: { domain: true, owner: true, controlMappings: true } });
  if (filters.linked === "linked") return rows.filter((row) => row.controlMappings.length > 0);
  if (filters.linked === "unlinked") return rows.filter((row) => row.controlMappings.length === 0);
  return rows;
}

export async function getObligation(id: string) {
  return getPrisma().regulatoryObligation.findUnique({ where: { id }, include: { framework: true, domain: true, owner: true, controlMappings: { include: { control: { include: { evidenceRequirements: true, owner: true } } } } } });
}

export async function getControls(filters: ControlFilters) {
  return getPrisma().control.findMany({ where: { ownerId: filters.owner, controlType: filters.controlType, operationType: filters.operationType, frequency: filters.frequency, status: filters.status, effectiveness: filters.effectiveness, OR: filters.search ? [{ controlReference: { contains: filters.search } }, { title: { contains: filters.search } }, { objective: { contains: filters.search } }] : undefined }, orderBy: { controlReference: "asc" }, include: { owner: true, obligationMappings: true, assessments: { orderBy: { assessmentDate: "desc" }, take: 1 } } });
}

export async function getControl(id: string) {
  return getPrisma().control.findUnique({ where: { id }, include: { owner: true, evidenceRequirements: { include: { requests: { include: { submissions: { orderBy: { submissionVersion: "desc" } } }, orderBy: { updatedAt: "desc" } } } }, evidenceRequests: { include: { requirement: true, submissions: { orderBy: { submissionVersion: "desc" } } } }, obligationMappings: { include: { obligation: { include: { domain: true } } } }, assessments: { include: { assessor: true, evidenceLinks: { include: { submission: true } }, findings: true }, orderBy: { updatedAt: "desc" } } } });
}

export async function getEvidenceRequests(filters: EvidenceFilters) {
  const rows = await getPrisma().evidenceRequest.findMany({ where: { controlId: filters.control, ownerId: filters.owner, status: filters.status, OR: filters.search ? [{ requestReference: { contains: filters.search } }, { requestDescription: { contains: filters.search } }, { control: { title: { contains: filters.search } } }, { requirement: { title: { contains: filters.search } } }] : undefined }, include: { control: true, requirement: true, ownerIdUser: true, submissions: { orderBy: { submissionVersion: "desc" }, take: 1 } }, orderBy: { updatedAt: "desc" } });
  return rows.map((row) => ({ ...row, health: getEvidenceHealthState(row, DEMO_NOW) })).filter((row) => !filters.health || row.health === filters.health);
}

export async function getEvidenceRequest(id: string) {
  return getPrisma().evidenceRequest.findUnique({ where: { id }, include: { control: true, requirement: true, ownerIdUser: true, requestedBy: true, submissions: { include: { submittedBy: true, reviews: { include: { reviewer: true }, orderBy: { reviewedAt: "desc" } } }, orderBy: { submissionVersion: "desc" } } } });
}

export async function getAssessments(filters: AssessmentFilters) {
  const rows = await getPrisma().controlAssessment.findMany({ where: { controlId: filters.control, assessorId: filters.assessor, status: filters.status, overallResult: filters.result, OR: filters.search ? [{ assessmentReference: { contains: filters.search } }, { control: { title: { contains: filters.search } } }] : undefined }, include: { control: true, assessor: true, findings: true }, orderBy: { updatedAt: "desc" } });
  return rows.filter((row) => (!filters.overdueReview || row.nextReviewDate < DEMO_NOW) && (!filters.hasFindings || row.findings.length > 0));
}

export async function getAssessment(id: string) {
  return getPrisma().controlAssessment.findUnique({ where: { id }, include: { control: true, assessor: true, evidenceLinks: { include: { submission: { include: { request: { include: { requirement: true } } } } } }, findings: { include: { owner: true } } } });
}

export async function getApprovedEvidenceForControl(controlId: string) {
  return getPrisma().evidenceSubmission.findMany({ where: { request: { controlId, status: "APPROVED" } }, include: { request: { include: { requirement: true } } }, orderBy: { submittedAt: "desc" } });
}

export async function getAuditPreview(entityType: string, entityId: string) {
  return getPrisma().auditEvent.findMany({ where: { OR: [{ entityType, entityId }, { entityId }] }, include: { actor: true }, orderBy: { createdAt: "desc" }, take: 8 });
}
