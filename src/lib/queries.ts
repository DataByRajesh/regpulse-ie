import type { Prisma } from "@prisma/client";
import { getPrisma } from "./prisma";
import { calculateDashboardSummary } from "./metrics";
import type { AssessmentFilters, ControlFilters, EvidenceFilters, GapFilters, IncidentFilters, ObligationFilters, ThirdPartyFilters } from "./filters";
import { getEvidenceHealthState } from "./evidence-rules";
import { isGapOverdue, remediationProgress } from "./gap-rules";
import { incidentDuration } from "./incident-rules";
import { contractExpiryState, exitPlanHealth, internalRiskIndicator, reviewDueState } from "./third-party-rules";

export const DEMO_NOW = new Date("2026-01-15T09:00:00.000Z");

export async function getReferenceData() {
  const prisma = getPrisma();
  const [domains, users, controls, obligations] = await Promise.all([
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.control.findMany({ orderBy: { controlReference: "asc" } }),
    prisma.regulatoryObligation.findMany({ orderBy: { reference: "asc" } }),
  ]);
  return { domains, users, controls, obligations };
}

export async function getDashboardData() {
  const prisma = getPrisma();
  const db = prisma as any;
  const [obligations, controls, evidenceRequests, assessments, gaps, remediationActions, incidents, services, byDomain, byEffectiveness] = await Promise.all([
    prisma.regulatoryObligation.findMany({ include: { controlMappings: true } }),
    prisma.control.findMany({ include: { assessments: true } }),
    prisma.evidenceRequest.findMany(),
    prisma.controlAssessment.findMany({ include: { findings: true } }),
    db.complianceGap.findMany(),
    db.remediationAction.findMany(),
    db.iCTIncident.findMany(),
    db.thirdPartyService.findMany(),
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { obligations: true } } } }),
    prisma.control.groupBy({ by: ["effectiveness"], _count: { _all: true } }),
  ]);
  const evidenceHealth = evidenceRequests.map((item) => getEvidenceHealthState(item, DEMO_NOW));
  return {
    summary: { ...calculateDashboardSummary(obligations, controls), openEvidenceRequests: evidenceRequests.filter((item) => !["APPROVED", "CANCELLED", "EXPIRED"].includes(item.status)).length, overdueEvidence: evidenceHealth.filter((item) => item === "OVERDUE").length, dueSoonEvidence: evidenceHealth.filter((item) => item === "DUE_SOON").length, evidenceUnderReview: evidenceRequests.filter((item) => ["SUBMITTED", "UNDER_REVIEW"].includes(item.status)).length, rejectedEvidence: evidenceRequests.filter((item) => item.status === "REJECTED").length, approvedEvidence: evidenceRequests.filter((item) => item.status === "APPROVED").length, expiredEvidence: evidenceHealth.filter((item) => item === "EXPIRED").length, assessmentsInProgress: assessments.filter((item) => ["DRAFT", "IN_PROGRESS"].includes(item.status)).length, assessmentsAwaitingApproval: assessments.filter((item) => item.status === "SUBMITTED").length, controlsNeedingImprovement: assessments.filter((item) => item.overallResult === "NEEDS_IMPROVEMENT").length, unsatisfactoryControls: assessments.filter((item) => item.overallResult === "UNSATISFACTORY").length, openHighCriticalGaps: gaps.filter((gap: any) => !["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(gap.status) && ["HIGH", "CRITICAL"].includes(gap.riskSeverity)).length, overdueGaps: gaps.filter((gap: any) => isGapOverdue(gap.targetDate, gap.status, DEMO_NOW)).length, overdueRemediationActions: remediationActions.filter((action: any) => action.targetDate < DEMO_NOW && !["COMPLETED", "CANCELLED"].includes(action.status)).length, gapsAwaitingClosureReview: gaps.filter((gap: any) => gap.status === "READY_FOR_REVIEW").length, acceptedRisks: gaps.filter((gap: any) => gap.status === "ACCEPTED_RISK").length, openICTIncidents: incidents.filter((incident: any) => incident.status !== "CLOSED").length, potentiallyReportableIncidents: incidents.filter((incident: any) => ["POTENTIALLY_REPORTABLE", "REPORTABLE"].includes(incident.reportingAssessment)).length, criticalThirdPartyServices: services.filter((service: any) => service.serviceCriticality === "CRITICAL").length, missingOrOutdatedExitPlans: services.filter((service: any) => ["NOT_STARTED", "OUTDATED", "DRAFT"].includes(service.exitPlanStatus)).length, overdueThirdPartyReviews: services.filter((service: any) => service.nextReviewDate && service.nextReviewDate < DEMO_NOW).length },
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
  return getPrisma().evidenceRequest.findUnique({ where: { id }, include: { control: true, requirement: true, ownerIdUser: true, requestedBy: true, submissions: { include: { submittedBy: true, files: { include: { uploadedBy: true }, orderBy: { createdAt: "desc" } }, reviews: { include: { reviewer: true }, orderBy: { reviewedAt: "desc" } } }, orderBy: { submissionVersion: "desc" } } } });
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

async function usersById() { const users = await getPrisma().user.findMany(); return new Map(users.map((user) => [user.id, user])); }
async function controlsById() { const controls = await getPrisma().control.findMany(); return new Map(controls.map((control) => [control.id, control])); }
async function obligationsById() { const obligations = await getPrisma().regulatoryObligation.findMany(); return new Map(obligations.map((obligation) => [obligation.id, obligation])); }

export async function getGaps(filters: GapFilters) {
  const prisma = getPrisma(); const db = prisma as any;
  const rows = await db.complianceGap.findMany({ where: { ownerId: filters.owner, riskSeverity: filters.severity, status: filters.status, sourceType: filters.sourceType, controlId: filters.control, obligationId: filters.obligation, OR: filters.search ? [{ gapReference: { contains: filters.search } }, { title: { contains: filters.search } }, { description: { contains: filters.search } }] : undefined }, orderBy: [{ status: "asc" }, { targetDate: "asc" }] });
  const [users, controls, obligations, actions] = await Promise.all([usersById(), controlsById(), obligationsById(), db.remediationAction.findMany()]);
  return rows.map((gap: any) => ({ ...gap, owner: users.get(gap.ownerId), control: gap.controlId ? controls.get(gap.controlId) : null, obligation: gap.obligationId ? obligations.get(gap.obligationId) : null, actions: actions.filter((action: any) => action.gapId === gap.id), overdue: isGapOverdue(gap.targetDate, gap.status, DEMO_NOW), progress: remediationProgress(actions.filter((action: any) => action.gapId === gap.id)) })).filter((gap: any) => (!filters.overdue || gap.overdue) && (!filters.acceptedRisk || gap.status === "ACCEPTED_RISK") && (!filters.awaitingReview || gap.status === "READY_FOR_REVIEW"));
}

export async function getGap(id: string) {
  const prisma = getPrisma(); const db = prisma as any;
  const gap = await db.complianceGap.findUnique({ where: { id } }); if (!gap) return null;
  const [users, controls, obligations, actions, evidenceLinks, reviews, audit, approvedEvidence] = await Promise.all([usersById(), controlsById(), obligationsById(), db.remediationAction.findMany({ where: { gapId: id }, orderBy: { targetDate: "asc" } }), db.gapEvidenceLink.findMany({ where: { gapId: id } }), db.gapReview.findMany({ where: { gapId: id }, orderBy: { reviewedAt: "desc" } }), getAuditPreview("ComplianceGap", id), db.evidenceSubmission.findMany({ where: { request: { status: "APPROVED" } }, include: { request: true }, orderBy: { submittedAt: "desc" } })]);
  const linkedEvidence = await db.evidenceSubmission.findMany({ where: { id: { in: evidenceLinks.map((link: any) => link.evidenceSubmissionId) } }, include: { request: true } });
  return { ...gap, owner: users.get(gap.ownerId), identifiedBy: users.get(gap.identifiedById), control: gap.controlId ? controls.get(gap.controlId) : null, obligation: gap.obligationId ? obligations.get(gap.obligationId) : null, actions, evidenceLinks, linkedEvidence, reviews: reviews.map((review: any) => ({ ...review, reviewer: users.get(review.reviewerId) })), audit, approvedEvidence, progress: remediationProgress(actions), overdue: isGapOverdue(gap.targetDate, gap.status, DEMO_NOW) };
}

export async function getIncidents(filters: IncidentFilters) {
  const prisma = getPrisma(); const db = prisma as any;
  const rows = await db.iCTIncident.findMany({ where: { ownerId: filters.owner, severity: filters.severity, status: filters.status, affectedService: filters.affectedService, reportingAssessment: filters.reportingAssessment, OR: filters.search ? [{ incidentReference: { contains: filters.search } }, { title: { contains: filters.search } }, { affectedService: { contains: filters.search } }] : undefined }, orderBy: [{ status: "asc" }, { detectedAt: "desc" }] });
  const [users, actions, links] = await Promise.all([usersById(), db.incidentAction.findMany(), db.incidentControlLink.findMany()]);
  return rows.map((incident: any) => ({ ...incident, owner: users.get(incident.ownerId), actions: actions.filter((action: any) => action.incidentId === incident.id), controlCount: links.filter((link: any) => link.incidentId === incident.id).length, durationHours: incidentDuration(incident.detectedAt, incident.closedAt ?? incident.recoveredAt), overdueActions: actions.filter((action: any) => action.incidentId === incident.id && action.targetDate < DEMO_NOW && !["COMPLETED", "CANCELLED"].includes(action.status)).length })).filter((incident: any) => (!filters.openClosed || (filters.openClosed === "open" ? incident.status !== "CLOSED" : incident.status === "CLOSED")) && (!filters.overdueActions || incident.overdueActions > 0));
}

export async function getIncident(id: string) {
  const prisma = getPrisma(); const db = prisma as any;
  const incident = await db.iCTIncident.findUnique({ where: { id } }); if (!incident) return null;
  const [users, controls, actions, controlLinks, evidenceLinks, gapRows, audit] = await Promise.all([usersById(), controlsById(), db.incidentAction.findMany({ where: { incidentId: id } }), db.incidentControlLink.findMany({ where: { incidentId: id } }), db.incidentEvidenceLink.findMany({ where: { incidentId: id } }), db.complianceGap.findMany({ where: { sourceIncidentId: id } }), getAuditPreview("ICTIncident", id)]);
  return { ...incident, owner: users.get(incident.ownerId), reportedBy: users.get(incident.reportedById), actions: actions.map((action: any) => ({ ...action, owner: users.get(action.ownerId) })), controlLinks: controlLinks.map((link: any) => ({ ...link, control: controls.get(link.controlId) })), evidenceLinks, gaps: gapRows, audit };
}

export async function getThirdPartyServices(filters: ThirdPartyFilters) {
  const prisma = getPrisma(); const db = prisma as any;
  const [services, providers, users, gaps, controlLinks] = await Promise.all([db.thirdPartyService.findMany({ where: { providerId: filters.provider, serviceCriticality: filters.criticality, concentrationRiskLevel: filters.concentrationRisk, exitPlanStatus: filters.exitPlanStatus, OR: filters.search ? [{ serviceReference: { contains: filters.search } }, { serviceName: { contains: filters.search } }, { supportedBusinessFunction: { contains: filters.search } }] : undefined }, orderBy: { serviceReference: "asc" } }), db.thirdPartyProvider.findMany(), usersById(), db.complianceGap.findMany(), db.thirdPartyControlLink.findMany()]);
  const providerMap = new Map(providers.map((provider: any) => [provider.id, provider]));
  return services.map((service: any) => { const provider = providerMap.get(service.providerId) as any; const serviceControlLinks = controlLinks.filter((link: any) => link.serviceId === service.id); const openGaps = gaps.filter((gap: any) => gap.sourceThirdPartyServiceId === service.id && !["CLOSED", "ACCEPTED_RISK", "CANCELLED"].includes(gap.status)); return { ...service, provider, owner: users.get(service.ownerId), controlLinks: serviceControlLinks, openGaps, reviewDueState: reviewDueState(service.nextReviewDate, DEMO_NOW), contractExpiryState: contractExpiryState(service.contractEndDate, DEMO_NOW), exitPlanHealth: exitPlanHealth(service.serviceCriticality, service.exitPlanStatus), internalRiskIndicator: internalRiskIndicator({ serviceCriticality: service.serviceCriticality, riskTier: provider?.riskTier ?? "LOW", concentrationRiskLevel: service.concentrationRiskLevel, exitPlanStatus: service.exitPlanStatus, nextReviewDate: service.nextReviewDate }, DEMO_NOW) }; }).filter((service: any) => (!filters.riskTier || service.provider?.riskTier === filters.riskTier) && (!filters.overdueReview || service.reviewDueState === "OVERDUE") && (!filters.openGaps || service.openGaps.length > 0));
}

export async function getThirdPartyService(id: string) {
  const prisma = getPrisma(); const db = prisma as any;
  const service = await db.thirdPartyService.findUnique({ where: { id } }); if (!service) return null;
  const [provider, users, controls, controlLinks, evidenceLinks, reviews, incidents, gaps, audit] = await Promise.all([db.thirdPartyProvider.findUnique({ where: { id: service.providerId } }), usersById(), controlsById(), db.thirdPartyControlLink.findMany({ where: { serviceId: id } }), db.thirdPartyEvidenceLink.findMany({ where: { serviceId: id } }), db.thirdPartyReview.findMany({ where: { serviceId: id }, orderBy: { reviewDate: "desc" } }), db.iCTIncident.findMany({ where: { affectedService: service.serviceName } }), db.complianceGap.findMany({ where: { sourceThirdPartyServiceId: id } }), getAuditPreview("ThirdPartyService", id)]);
  return { ...service, provider, owner: users.get(service.ownerId), controlLinks: controlLinks.map((link: any) => ({ ...link, control: controls.get(link.controlId) })), evidenceLinks, reviews: reviews.map((review: any) => ({ ...review, reviewer: users.get(review.reviewerId) })), incidents, gaps, audit, reviewDueState: reviewDueState(service.nextReviewDate, DEMO_NOW), contractExpiryState: contractExpiryState(service.contractEndDate, DEMO_NOW), exitPlanHealth: exitPlanHealth(service.serviceCriticality, service.exitPlanStatus), internalRiskIndicator: internalRiskIndicator({ serviceCriticality: service.serviceCriticality, riskTier: provider?.riskTier ?? "LOW", concentrationRiskLevel: service.concentrationRiskLevel, exitPlanStatus: service.exitPlanStatus, nextReviewDate: service.nextReviewDate }, DEMO_NOW) };
}
