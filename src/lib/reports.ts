import { getDashboardData } from "@/lib/queries";
import { getPrisma } from "@/lib/prisma";
import {
  concentrationRiskLabels,
  effectivenessLabels,
  exitPlanStatusLabels,
  formatDate,
  gapSourceTypeLabels,
  gapStatusLabels,
  incidentSeverityLabels,
  incidentStatusLabels,
  remediationActionStatusLabels,
  reportingAssessmentLabels,
  riskSeverityLabels,
  serviceCriticalityLabels,
} from "@/lib/format";

export type ReportFormat = "csv" | "json" | "md";
export type ReportColumn = { key: string; label: string };
export type ReportRow = Record<string, string | number | boolean | null>;
export type ReportPayload = {
  id: ReportId;
  title: string;
  description: string;
  generatedAt: string;
  summaryCards: { label: string; value: string | number }[];
  columns: ReportColumn[];
  rows: ReportRow[];
};

export const REPORT_DEFINITIONS = [
  { id: "management-readiness", title: "Management readiness", description: "Executive view of evidence, assessments, gaps, incidents and third-party readiness." },
  { id: "open-gaps", title: "Open gap report", description: "Open compliance gaps, accepted risks and closure-review items with owners and due dates." },
  { id: "remediation-actions", title: "Remediation actions", description: "Remediation action plan status for gaps, including blocked and overdue work." },
  { id: "ict-incidents", title: "ICT incident summary", description: "ICT incident lifecycle, reporting assessment and recovery status." },
  { id: "third-party-risk", title: "Third-party risk", description: "Provider and service criticality, concentration risk, exit-plan health and review dates." },
  { id: "evidence-coverage", title: "Evidence coverage", description: "Evidence request coverage, review state and approval status by control." },
  { id: "audit-history", title: "Audit history", description: "Recent deterministic audit events for management and assurance review." },
] as const;

export type ReportId = (typeof REPORT_DEFINITIONS)[number]["id"];

const generatedAt = () => new Date().toISOString();
const label = (labels: Record<string, string>, value?: string | null) => (value ? labels[value] ?? value : "-");
const date = (value?: Date | string | null) => (value ? formatDate(value) : "-");
const terminalGapStatuses = ["CLOSED", "ACCEPTED_RISK", "CANCELLED"];
const terminalActionStatuses = ["COMPLETED", "CANCELLED"];
const demoNow = new Date("2026-01-15T09:00:00.000Z");

function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}

export function normaliseReportId(value: string | null): ReportId | null {
  return REPORT_DEFINITIONS.some((definition) => definition.id === value) ? (value as ReportId) : null;
}

export function csvEscape(value: string | number | boolean | null | undefined) {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(columns: ReportColumn[], rows: ReportRow[]) {
  const header = columns.map((column) => csvEscape(column.label)).join(",");
  const body = rows.map((row) => columns.map((column) => csvEscape(row[column.key])).join(","));
  return [header, ...body].join("\n");
}

export function toMarkdownTable(columns: ReportColumn[], rows: ReportRow[]) {
  const normalise = (value: string | number | boolean | null | undefined) => String(value ?? "-").replaceAll("|", "\\|");
  const header = `| ${columns.map((column) => normalise(column.label)).join(" | ")} |`;
  const divider = `| ${columns.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${columns.map((column) => normalise(row[column.key])).join(" | ")} |`);
  return [header, divider, ...body].join("\n");
}

export function toMarkdownReport(payload: ReportPayload) {
  const cards = payload.summaryCards.map((card) => `- ${card.label}: ${card.value}`).join("\n");
  return [`# ${payload.title}`, "", payload.description, "", `Generated: ${payload.generatedAt}`, "", cards, "", toMarkdownTable(payload.columns, payload.rows)].join("\n");
}

export async function getReportPayload(reportId: ReportId): Promise<ReportPayload> {
  const definition = REPORT_DEFINITIONS.find((item) => item.id === reportId)!;
  const db = getPrisma() as any;
  const users = byId<{ id: string; name: string }>(await db.user.findMany({ select: { id: true, name: true } }));

  if (reportId === "management-readiness") {
    const data = await getDashboardData();
    const summary = data.summary;
    const rows = [
      ["Evidence", "Open requests", summary.openEvidenceRequests],
      ["Evidence", "Overdue evidence", summary.overdueEvidence],
      ["Assessments", "In progress", summary.assessmentsInProgress],
      ["Assessments", "Awaiting approval", summary.assessmentsAwaitingApproval],
      ["Gaps", "High or critical open gaps", summary.openHighCriticalGaps],
      ["Gaps", "Awaiting closure review", summary.gapsAwaitingClosureReview],
      ["Incidents", "Open ICT incidents", summary.openICTIncidents],
      ["Third parties", "Critical services", summary.criticalThirdPartyServices],
      ["Third parties", "Missing or outdated exit plans", summary.missingOrOutdatedExitPlans],
    ].map(([domain, indicator, count]) => ({ domain, indicator, count }));
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Open high/critical gaps", value: summary.openHighCriticalGaps }, { label: "Open ICT incidents", value: summary.openICTIncidents }, { label: "Critical services", value: summary.criticalThirdPartyServices }], columns: [{ key: "domain", label: "Domain" }, { key: "indicator", label: "Indicator" }, { key: "count", label: "Count" }], rows };
  }

  if (reportId === "open-gaps") {
    const gaps = await db.complianceGap.findMany({ orderBy: [{ targetDate: "asc" }, { gapReference: "asc" }] });
    const rows = gaps.map((gap: any) => ({ gapReference: gap.gapReference, title: gap.title, status: label(gapStatusLabels, gap.status), severity: label(riskSeverityLabels, gap.riskSeverity), source: label(gapSourceTypeLabels, gap.sourceType), owner: users.get(gap.ownerId)?.name ?? "-", targetDate: date(gap.targetDate), closureState: gap.status === "ACCEPTED_RISK" ? "Accepted risk" : gap.status === "READY_FOR_REVIEW" ? "Awaiting independent review" : terminalGapStatuses.includes(gap.status) ? "Closed" : "Open" }));
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Rows", value: rows.length }, { label: "Open high/critical", value: gaps.filter((gap: any) => !terminalGapStatuses.includes(gap.status) && ["HIGH", "CRITICAL"].includes(gap.riskSeverity)).length }, { label: "Accepted risks", value: gaps.filter((gap: any) => gap.status === "ACCEPTED_RISK").length }], columns: [{ key: "gapReference", label: "Gap reference" }, { key: "title", label: "Title" }, { key: "status", label: "Status" }, { key: "severity", label: "Severity" }, { key: "source", label: "Source" }, { key: "owner", label: "Owner" }, { key: "targetDate", label: "Target date" }, { key: "closureState", label: "Closure state" }], rows };
  }

  if (reportId === "remediation-actions") {
    const [actions, gaps] = await Promise.all([db.remediationAction.findMany({ orderBy: [{ targetDate: "asc" }, { actionReference: "asc" }] }), db.complianceGap.findMany({ select: { id: true, gapReference: true, title: true } })]);
    const gapMap = byId<{ id: string; gapReference: string; title: string }>(gaps);
    const rows = actions.map((action: any) => ({ actionReference: action.actionReference, title: action.title, gapReference: gapMap.get(action.gapId)?.gapReference ?? "-", status: label(remediationActionStatusLabels, action.status), priority: label(riskSeverityLabels, action.priority), owner: users.get(action.ownerId)?.name ?? "-", targetDate: date(action.targetDate), completedAt: date(action.completedAt) }));
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Rows", value: rows.length }, { label: "Blocked", value: actions.filter((action: any) => action.status === "BLOCKED").length }, { label: "Overdue", value: actions.filter((action: any) => action.targetDate < demoNow && !terminalActionStatuses.includes(action.status)).length }], columns: [{ key: "actionReference", label: "Action reference" }, { key: "title", label: "Title" }, { key: "gapReference", label: "Gap" }, { key: "status", label: "Status" }, { key: "priority", label: "Priority" }, { key: "owner", label: "Owner" }, { key: "targetDate", label: "Target date" }, { key: "completedAt", label: "Completed" }], rows };
  }

  if (reportId === "ict-incidents") {
    const incidents = await db.iCTIncident.findMany({ orderBy: [{ detectedAt: "desc" }, { incidentReference: "asc" }] });
    const rows = incidents.map((incident: any) => ({ incidentReference: incident.incidentReference, title: incident.title, severity: label(incidentSeverityLabels, incident.severity), status: label(incidentStatusLabels, incident.status), owner: users.get(incident.ownerId)?.name ?? "-", affectedService: incident.affectedService, detectedAt: date(incident.detectedAt), recoveredAt: date(incident.recoveredAt), reportingAssessment: label(reportingAssessmentLabels, incident.reportingAssessment) }));
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Rows", value: rows.length }, { label: "Open", value: incidents.filter((incident: any) => incident.status !== "CLOSED").length }, { label: "Potentially reportable", value: incidents.filter((incident: any) => ["POTENTIALLY_REPORTABLE", "REPORTABLE"].includes(incident.reportingAssessment)).length }], columns: [{ key: "incidentReference", label: "Incident reference" }, { key: "title", label: "Title" }, { key: "severity", label: "Severity" }, { key: "status", label: "Status" }, { key: "owner", label: "Owner" }, { key: "affectedService", label: "Affected service" }, { key: "detectedAt", label: "Detected" }, { key: "recoveredAt", label: "Recovered" }, { key: "reportingAssessment", label: "Reporting assessment" }], rows };
  }

  if (reportId === "third-party-risk") {
    const [services, providers, gaps] = await Promise.all([db.thirdPartyService.findMany({ orderBy: [{ serviceCriticality: "desc" }, { serviceReference: "asc" }] }), db.thirdPartyProvider.findMany(), db.complianceGap.findMany({ where: { sourceType: "THIRD_PARTY_REVIEW" } })]);
    const providerMap = byId<{ id: string; tradingName: string; legalName: string; riskTier: string }>(providers);
    const rows = services.map((service: any) => { const provider = providerMap.get(service.providerId) as any; const openGaps = gaps.filter((gap: any) => gap.sourceThirdPartyServiceId === service.id && !terminalGapStatuses.includes(gap.status)).length; return { provider: provider?.tradingName ?? provider?.legalName ?? "-", serviceReference: service.serviceReference, serviceName: service.serviceName, criticality: label(serviceCriticalityLabels, service.serviceCriticality), concentrationRisk: label(concentrationRiskLabels, service.concentrationRiskLevel), exitPlanStatus: label(exitPlanStatusLabels, service.exitPlanStatus), owner: users.get(service.ownerId)?.name ?? "-", nextReviewDate: date(service.nextReviewDate), openGaps }; });
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Rows", value: rows.length }, { label: "Critical services", value: services.filter((service: any) => service.serviceCriticality === "CRITICAL").length }, { label: "Weak exit plans", value: services.filter((service: any) => ["NOT_STARTED", "DRAFT", "OUTDATED"].includes(service.exitPlanStatus)).length }], columns: [{ key: "provider", label: "Provider" }, { key: "serviceReference", label: "Service reference" }, { key: "serviceName", label: "Service" }, { key: "criticality", label: "Criticality" }, { key: "concentrationRisk", label: "Concentration risk" }, { key: "exitPlanStatus", label: "Exit plan" }, { key: "owner", label: "Owner" }, { key: "nextReviewDate", label: "Next review" }, { key: "openGaps", label: "Open gaps" }], rows };
  }

  if (reportId === "evidence-coverage") {
    const [controls, requirements, requests] = await Promise.all([db.control.findMany({ orderBy: { controlReference: "asc" } }), db.evidenceRequirement.findMany(), db.evidenceRequest.findMany()]);
    const rows = controls.map((control: any) => { const controlRequirements = requirements.filter((requirement: any) => requirement.controlId === control.id); const controlRequests = requests.filter((request: any) => request.controlId === control.id); return { controlReference: control.controlReference, title: control.title, owner: users.get(control.ownerId)?.name ?? "-", effectiveness: label(effectivenessLabels, control.effectiveness), requirements: controlRequirements.length, requests: controlRequests.length, approved: controlRequests.filter((request: any) => request.status === "APPROVED").length, overdue: controlRequests.filter((request: any) => request.dueDate < demoNow && !["APPROVED", "CANCELLED", "EXPIRED"].includes(request.status)).length }; });
    return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Controls", value: rows.length }, { label: "Evidence requests", value: requests.length }, { label: "Approved", value: requests.filter((request: any) => request.status === "APPROVED").length }], columns: [{ key: "controlReference", label: "Control reference" }, { key: "title", label: "Control" }, { key: "owner", label: "Owner" }, { key: "effectiveness", label: "Effectiveness" }, { key: "requirements", label: "Requirements" }, { key: "requests", label: "Requests" }, { key: "approved", label: "Approved" }, { key: "overdue", label: "Overdue" }], rows };
  }

  const auditEvents = await db.auditEvent.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const rows = auditEvents.map((event: any) => ({ createdAt: date(event.createdAt), entityType: event.entityType, entityId: event.entityId, action: event.action, actor: users.get(event.actorId)?.name ?? "-", summary: event.summary }));
  return { ...definition, id: reportId, generatedAt: generatedAt(), summaryCards: [{ label: "Rows", value: rows.length }, { label: "Entities", value: new Set(auditEvents.map((event: any) => event.entityType)).size }, { label: "Actors", value: new Set(auditEvents.map((event: any) => event.actorId)).size }], columns: [{ key: "createdAt", label: "Created" }, { key: "entityType", label: "Entity type" }, { key: "entityId", label: "Entity ID" }, { key: "action", label: "Action" }, { key: "actor", label: "Actor" }, { key: "summary", label: "Summary" }], rows };
}






