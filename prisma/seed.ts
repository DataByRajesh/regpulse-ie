import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const now = new Date("2026-01-15T09:00:00.000Z");
const day = 24 * 60 * 60 * 1000;
const dt = (offset: number) => new Date(now.getTime() + offset * day);

async function main() {
  const db = prisma as any;
  await db.gapReview.deleteMany();
  await db.gapEvidenceLink.deleteMany();
  await db.remediationAction.deleteMany();
  await db.complianceGap.deleteMany();
  await db.incidentEvidenceLink.deleteMany();
  await db.incidentAction.deleteMany();
  await db.incidentControlLink.deleteMany();
  await db.iCTIncident.deleteMany();
  await db.thirdPartyReview.deleteMany();
  await db.thirdPartyEvidenceLink.deleteMany();
  await db.thirdPartyControlLink.deleteMany();
  await db.thirdPartyService.deleteMany();
  await db.thirdPartyProvider.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.assessmentFinding.deleteMany();
  await prisma.assessmentEvidenceLink.deleteMany();
  await (prisma as any).evidenceFile.deleteMany();
  await prisma.evidenceReview.deleteMany();
  await prisma.evidenceSubmission.deleteMany();
  await prisma.evidenceRequest.deleteMany();
  await prisma.controlAssessment.deleteMany();
  await prisma.evidenceRequirement.deleteMany();
  await prisma.obligationControlMapping.deleteMany();
  await prisma.control.deleteMany();
  await prisma.regulatoryObligation.deleteMany();
  await prisma.regulatoryDomain.deleteMany();
  await prisma.regulatoryFramework.deleteMany();
  await prisma.user.deleteMany();

  const users = [
    ["usr-001", "Aoife Byrne", "aoife.byrne@example.test", "Operational Resilience Analyst", "Operational Resilience"],
    ["usr-002", "Cian Murphy", "cian.murphy@example.test", "Technology Risk Manager", "Technology Risk"],
    ["usr-003", "Niamh Walsh", "niamh.walsh@example.test", "Control Owner", "Platform Operations"],
    ["usr-004", "Liam O'Sullivan", "liam.osullivan@example.test", "Compliance Operations Analyst", "Compliance Operations"],
    ["usr-005", "Sadhbh Kelly", "sadhbh.kelly@example.test", "Internal Reviewer", "Internal Audit"],
    ["usr-006", "Eoin Doyle", "eoin.doyle@example.test", "Control Owner", "Vendor Management"],
    ["usr-007", "Roisin Admin", "admin@example.test", "Administrator", "Platform Administration"],
  ];
  for (const [id, name, email, roleTitle, department] of users) {
    await prisma.user.create({ data: { id, name, email, roleTitle, department, active: true, createdAt: now, updatedAt: now } });
  }

  await prisma.regulatoryFramework.create({ data: {
    id: "fw-dora", code: "DORA", name: "Digital Operational Resilience Act", jurisdiction: "European Union / Ireland", versionLabel: "Synthetic Sprint 1 interpretation", effectiveDate: new Date("2025-01-17T00:00:00.000Z"), sourceReference: "Regulation (EU) 2022/2554, simplified internal interpretation", description: "Simplified internal DORA-oriented framework for portfolio demonstration only.", active: true, createdAt: now, updatedAt: now,
  }});

  const domains = [
    ["dom-ict-risk", "ICT_RISK", "ICT risk management", "Governance of ICT assets, access, backups and risk controls."],
    ["dom-incident", "ICT_INCIDENT", "ICT incident management", "Classification, escalation, reporting and lessons learned."],
    ["dom-testing", "RESILIENCE_TESTING", "Digital operational resilience testing", "Testing of continuity, restoration and scenario exercises."],
    ["dom-third-party", "THIRD_PARTY", "ICT third-party risk management", "Oversight, exit plans and service provider review."],
    ["dom-governance", "GOVERNANCE", "Governance and accountability", "Management reporting, ownership and control accountability."],
    ["dom-sharing", "INFO_SHARING", "Information sharing", "Controlled sharing of threat and resilience intelligence."],
  ];
  for (const [id, code, name, description] of domains) {
    await prisma.regulatoryDomain.create({ data: { id, code, name, description, sortOrder: domains.findIndex((d) => d[0] === id) + 1, frameworkId: "fw-dora", createdAt: now, updatedAt: now } });
  }

  const obligationRows = [
    ["obl-001","DORA-IRM-01","Maintain ICT risk inventory","dom-ict-risk","HIGH","MAPPED","usr-002"],["obl-002","DORA-IRM-02","Review privileged access","dom-ict-risk","CRITICAL","ACTION_REQUIRED","usr-003"],["obl-003","DORA-IRM-03","Validate backup restoration","dom-ict-risk","HIGH","IN_REVIEW","usr-003"],
    ["obl-004","DORA-INC-01","Classify major ICT incidents","dom-incident","CRITICAL","MAPPED","usr-001"],["obl-005","DORA-INC-02","Escalate severe incidents","dom-incident","HIGH","MAPPED","usr-001"],["obl-006","DORA-INC-03","Retain incident evidence","dom-incident","MEDIUM","NOT_ASSESSED","usr-004"],
    ["obl-007","DORA-DRT-01","Run resilience scenario tests","dom-testing","HIGH","IN_REVIEW","usr-002"],["obl-008","DORA-DRT-02","Perform business continuity exercises","dom-testing","MEDIUM","MAPPED","usr-001"],["obl-009","DORA-DRT-03","Track remediation from tests","dom-testing","HIGH","ACTION_REQUIRED","usr-005"],
    ["obl-010","DORA-TPR-01","Review critical ICT providers","dom-third-party","CRITICAL","MAPPED","usr-006"],["obl-011","DORA-TPR-02","Maintain provider exit plans","dom-third-party","HIGH","IN_REVIEW","usr-006"],["obl-012","DORA-TPR-03","Test provider exit procedures","dom-third-party","HIGH","ACTION_REQUIRED","usr-006"],
    ["obl-013","DORA-GOV-01","Assign resilience accountability","dom-governance","HIGH","MAPPED","usr-002"],["obl-014","DORA-GOV-02","Report ICT risk to management","dom-governance","HIGH","MAPPED","usr-004"],["obl-015","DORA-GOV-03","Maintain control ownership","dom-governance","MEDIUM","MAPPED","usr-005"],
    ["obl-016","DORA-ISH-01","Define information-sharing criteria","dom-sharing","MEDIUM","NOT_ASSESSED","usr-004"],["obl-017","DORA-ISH-02","Record threat intelligence decisions","dom-sharing","LOW","IN_REVIEW","usr-001"],["obl-018","DORA-ISH-03","Protect shared operational data","dom-sharing","HIGH","MAPPED","usr-002"],
  ] as const;
  for (const [id, reference, title, domainId, priority, status, ownerId] of obligationRows) {
    await prisma.regulatoryObligation.create({ data: { id, reference, title, domainId, priority, status, ownerId, frameworkId: "fw-dora", createdAt: dt(-20 + Number(id.slice(-3))), updatedAt: dt(-5 + Number(id.slice(-3))), requirementSummary: `Simplified internal interpretation: ${title.toLowerCase()} should be defined, evidenced and periodically reviewed.`, businessInterpretation: `Teams should maintain an auditable operating procedure for ${title.toLowerCase()} with clear ownership, review cadence and retained evidence.`, applicabilityNotes: "Synthetic DORA-oriented summary for an Irish/EU FinTech operating model; not legal advice or complete regulatory text." } });
  }

  const controlRows = [
    ["ctl-001","CTRL-ICT-001","ICT asset and risk inventory","PREVENTIVE","HYBRID","MONTHLY","ACTIVE","EFFECTIVE","usr-002"],["ctl-002","CTRL-ICT-002","Privileged access recertification","PREVENTIVE","MANUAL","QUARTERLY","UNDER_REVIEW","PARTIALLY_EFFECTIVE","usr-003"],["ctl-003","CTRL-ICT-003","Backup restoration test","DETECTIVE","HYBRID","QUARTERLY","ACTIVE","PARTIALLY_EFFECTIVE","usr-003"],
    ["ctl-004","CTRL-INC-001","Incident classification checklist","DETECTIVE","MANUAL","EVENT_DRIVEN","ACTIVE","EFFECTIVE","usr-001"],["ctl-005","CTRL-INC-002","Incident escalation runbook","CORRECTIVE","HYBRID","EVENT_DRIVEN","ACTIVE","EFFECTIVE","usr-001"],["ctl-006","CTRL-INC-003","Incident evidence retention review","DETECTIVE","MANUAL","MONTHLY","DRAFT","NOT_ASSESSED","usr-004"],
    ["ctl-007","CTRL-DRT-001","Resilience scenario test plan","DETECTIVE","MANUAL","ANNUAL","UNDER_REVIEW","PARTIALLY_EFFECTIVE","usr-002"],["ctl-008","CTRL-DRT-002","Business continuity exercise","CORRECTIVE","MANUAL","ANNUAL","ACTIVE","EFFECTIVE","usr-001"],["ctl-009","CTRL-DRT-003","Test finding remediation tracker","CORRECTIVE","HYBRID","MONTHLY","UNDER_REVIEW","INEFFECTIVE","usr-005"],
    ["ctl-010","CTRL-TPR-001","Critical provider service review","DETECTIVE","MANUAL","QUARTERLY","ACTIVE","EFFECTIVE","usr-006"],["ctl-011","CTRL-TPR-002","Provider exit plan review","CORRECTIVE","MANUAL","ANNUAL","ACTIVE","PARTIALLY_EFFECTIVE","usr-006"],["ctl-012","CTRL-TPR-003","Exit-plan tabletop test","DETECTIVE","MANUAL","ANNUAL","DRAFT","NOT_ASSESSED","usr-006"],
    ["ctl-013","CTRL-GOV-001","Management ICT risk report","DETECTIVE","MANUAL","MONTHLY","ACTIVE","EFFECTIVE","usr-004"],["ctl-014","CTRL-GOV-002","Control owner attestation","PREVENTIVE","HYBRID","QUARTERLY","ACTIVE","EFFECTIVE","usr-005"],["ctl-015","CTRL-ISH-001","Threat intelligence sharing approval","PREVENTIVE","MANUAL","EVENT_DRIVEN","ACTIVE","NOT_ASSESSED","usr-002"],
  ] as const;
  for (const [id, controlReference, title, controlType, operationType, frequency, status, effectiveness, ownerId] of controlRows) {
    await prisma.control.create({ data: { id, controlReference, title, controlType, operationType, frequency, status, effectiveness, ownerId, createdAt: dt(-30 + Number(id.slice(-3))), updatedAt: dt(-3 + Number(id.slice(-3))), objective: `Ensure ${title.toLowerCase()} operates consistently and produces reviewable evidence.`, description: `${title} defines accountable steps, retained artefacts and review points for Sprint 1 read-only demonstration.` } });
  }

  const mappings = [[1,1,"FULL"],[2,2,"PARTIAL"],[3,3,"PARTIAL"],[4,4,"FULL"],[4,5,"SUPPORTING"],[5,5,"FULL"],[6,6,"SUPPORTING"],[7,7,"PARTIAL"],[8,8,"FULL"],[9,9,"PARTIAL"],[10,10,"FULL"],[10,11,"SUPPORTING"],[11,11,"PARTIAL"],[12,12,"PARTIAL"],[13,14,"FULL"],[14,13,"FULL"],[15,14,"FULL"],[16,15,"SUPPORTING"],[17,15,"PARTIAL"],[18,15,"FULL"],[1,14,"SUPPORTING"],[2,1,"SUPPORTING"],[7,3,"SUPPORTING"],[11,10,"SUPPORTING"]] as const;
  for (const [obl, ctl, coverageLevel] of mappings) {
    await prisma.obligationControlMapping.create({ data: { id: `map-${String(obl).padStart(2,"0")}-${String(ctl).padStart(2,"0")}`, obligationId: `obl-${String(obl).padStart(3,"0")}`, controlId: `ctl-${String(ctl).padStart(3,"0")}`, coverageLevel, mappingRationale: "Synthetic mapping showing how the control supports the simplified internal interpretation.", createdAt: now } });
  }

  const evidenceTypes = ["POLICY","PROCEDURE","REPORT","SYSTEM_RECORD","TEST_RESULT","MEETING_RECORD","CONTRACT","OTHER"] as const;
  for (let i = 1; i <= 20; i++) {
    const controlId = `ctl-${String(((i - 1) % 15) + 1).padStart(3,"0")}`;
    await prisma.evidenceRequirement.create({ data: { id: `evr-${String(i).padStart(3,"0")}`, reference: `EV-${String(i).padStart(3,"0")}`, title: `Evidence requirement ${i}`, description: "Retain dated artefact with owner, review outcome and exception notes where relevant.", evidenceType: evidenceTypes[(i - 1) % evidenceTypes.length], frequency: i % 3 === 0 ? "QUARTERLY" : i % 2 === 0 ? "MONTHLY" : "EVENT_DRIVEN", mandatory: i % 5 !== 0, controlId, createdAt: now, updatedAt: now } });
  }

  const assessments = [[1,"SATISFACTORY",30],[2,"NEEDS_IMPROVEMENT",20],[3,"NEEDS_IMPROVEMENT",25],[4,"SATISFACTORY",40],[7,"NEEDS_IMPROVEMENT",15],[9,"UNSATISFACTORY",10],[10,"SATISFACTORY",50],[14,"SATISFACTORY",35]] as const;
  for (const [ctl, result, nextOffset] of assessments) {
    await prisma.controlAssessment.create({ data: { id: `ass-${String(ctl).padStart(3,"0")}`, controlId: `ctl-${String(ctl).padStart(3,"0")}`, assessmentReference: `ASS-SEED-${String(ctl).padStart(3,"0")}`, assessmentDate: dt(-30 + ctl), assessmentPeriodStart: dt(-120), assessmentPeriodEnd: dt(-30), assessorId: "usr-005", status: "APPROVED", startedById: "usr-005", submittedById: "usr-005", approvedById: "usr-002", startedAt: dt(-35), submittedAt: dt(-32), approvedAt: dt(-31), designEffectiveness: result === "SATISFACTORY" ? "EFFECTIVE" : result === "UNSATISFACTORY" ? "INEFFECTIVE" : "PARTIALLY_EFFECTIVE", operatingEffectiveness: result === "SATISFACTORY" ? "EFFECTIVE" : result === "UNSATISFACTORY" ? "INEFFECTIVE" : "PARTIALLY_EFFECTIVE", overallResult: result, findingsSummary: result === "SATISFACTORY" ? "No material exceptions in synthetic assessment." : "Synthetic exceptions require owner review and tracked remediation.", managementResponse: "Seeded management response for Sprint 2 assessment history.", nextReviewDate: dt(nextOffset), createdAt: now, updatedAt: now } });
  }


  const evidenceRequests = [
    ["evreq-001", "EVREQ-DRAFT", "evr-001", "ctl-001", "usr-003", "usr-001", "DRAFT", -2, 60],
    ["evreq-002", "EVREQ-ONTRACK", "evr-002", "ctl-002", "usr-003", "usr-001", "REQUESTED", 20, 80],
    ["evreq-003", "EVREQ-DUESOON", "evr-003", "ctl-003", "usr-003", "usr-001", "REQUESTED", 5, 95],
    ["evreq-004", "EVREQ-OVERDUE", "evr-004", "ctl-004", "usr-001", "usr-002", "REQUESTED", -5, 45],
    ["evreq-005", "EVREQ-SUBMITTED", "evr-005", "ctl-005", "usr-001", "usr-002", "SUBMITTED", 8, 70],
    ["evreq-006", "EVREQ-REVIEW", "evr-006", "ctl-006", "usr-004", "usr-002", "UNDER_REVIEW", 7, 70],
    ["evreq-007", "EVREQ-REJECTED", "evr-007", "ctl-007", "usr-002", "usr-004", "REJECTED", 7, 70],
    ["evreq-008", "EVREQ-RESUBMITTED", "evr-008", "ctl-008", "usr-001", "usr-004", "SUBMITTED", 10, 90],
    ["evreq-009", "EVREQ-APPROVED", "evr-009", "ctl-009", "usr-005", "usr-001", "APPROVED", 10, 90],
    ["evreq-010", "EVREQ-EXPIRED", "evr-010", "ctl-010", "usr-006", "usr-001", "APPROVED", -20, -1],
  ] as const;
  for (const [id, requestReference, requirementId, controlId, ownerId, requestedById, status, dueOffset, validOffset] of evidenceRequests) {
    await prisma.evidenceRequest.create({ data: { id, requestReference, requirementId, controlId, ownerId, requestedById, status, requestDescription: `Seeded ${status.toLowerCase()} evidence request scenario.`, dueDate: dt(dueOffset), validityEndDate: dt(validOffset), requestedAt: dt(-14), submittedAt: ["SUBMITTED","UNDER_REVIEW","APPROVED","REJECTED"].includes(status) ? dt(-4) : null, reviewedAt: ["UNDER_REVIEW","APPROVED","REJECTED"].includes(status) ? dt(-3) : null, approvedAt: status === "APPROVED" ? dt(-2) : null, rejectedAt: status === "REJECTED" ? dt(-2) : null, createdAt: dt(-15), updatedAt: dt(-1) } });
  }
  const submissionRows = [
    ["evsub-005-v1", "evreq-005", 1, "usr-001", null], ["evsub-006-v1", "evreq-006", 1, "usr-004", null], ["evsub-007-v1", "evreq-007", 1, "usr-002", null], ["evsub-008-v1", "evreq-008", 1, "usr-001", null], ["evsub-008-v2", "evreq-008", 2, "usr-001", "evsub-008-v1"], ["evsub-009-v1", "evreq-009", 1, "usr-005", null], ["evsub-010-v1", "evreq-010", 1, "usr-006", null],
  ] as const;
  for (const [id, requestId, version, submittedById, supersedesSubmissionId] of submissionRows) {
    await prisma.evidenceSubmission.create({ data: { id, requestId, submissionVersion: version, title: `Seeded evidence version ${version}`, description: "Synthetic metadata-only evidence submission for Sprint 2.", sourceReference: `DOC-${id.toUpperCase()}`, evidenceDate: dt(-6 + version), submittedById, submittedAt: dt(-5 + version), supersedesSubmissionId, createdAt: dt(-5 + version), updatedAt: dt(-5 + version) } });
  }
  await prisma.evidenceReview.create({ data: { id: "evrev-007-v1", submissionId: "evsub-007-v1", reviewerId: "usr-005", decision: "REJECT", reviewComment: "Missing restoration outcome and owner sign-off.", reviewedAt: dt(-2), createdAt: dt(-2) } });
  await prisma.evidenceReview.create({ data: { id: "evrev-009-v1", submissionId: "evsub-009-v1", reviewerId: "usr-002", decision: "APPROVE", reviewComment: "Evidence is complete for demo assessment use.", reviewedAt: dt(-2), createdAt: dt(-2) } });
  await prisma.evidenceReview.create({ data: { id: "evrev-010-v1", submissionId: "evsub-010-v1", reviewerId: "usr-002", decision: "APPROVE", reviewComment: "Approved but validity has now expired.", reviewedAt: dt(-10), createdAt: dt(-10) } });

  await prisma.controlAssessment.create({ data: { id: "ass-020", controlId: "ctl-009", assessmentReference: "ASS-DRAFT-020", assessmentDate: dt(-2), assessmentPeriodStart: dt(-30), assessmentPeriodEnd: dt(0), assessorId: "usr-005", status: "DRAFT", startedById: "usr-005", startedAt: dt(-2), designEffectiveness: "NOT_ASSESSED", operatingEffectiveness: "NOT_ASSESSED", overallResult: "NOT_ASSESSED", findingsSummary: "", managementResponse: "", nextReviewDate: dt(20), createdAt: dt(-2), updatedAt: dt(-2) } });
  await prisma.controlAssessment.create({ data: { id: "ass-021", controlId: "ctl-008", assessmentReference: "ASS-SUBMITTED-021", assessmentDate: dt(-1), assessmentPeriodStart: dt(-40), assessmentPeriodEnd: dt(-1), assessorId: "usr-005", status: "SUBMITTED", startedById: "usr-005", submittedById: "usr-005", startedAt: dt(-3), submittedAt: dt(-1), designEffectiveness: "PARTIALLY_EFFECTIVE", operatingEffectiveness: "PARTIALLY_EFFECTIVE", overallResult: "NEEDS_IMPROVEMENT", findingsSummary: "Evidence resubmission requires approval before closure.", managementResponse: "Control owner accepts improvement actions.", nextReviewDate: dt(35), createdAt: dt(-3), updatedAt: dt(-1) } });
  await prisma.assessmentEvidenceLink.create({ data: { id: "asslink-009", assessmentId: "ass-009", submissionId: "evsub-009-v1", linkageRationale: "Approved evidence supports current assessment.", createdAt: dt(-1) } });
  await prisma.assessmentFinding.create({ data: { id: "find-009", assessmentId: "ass-009", findingReference: "FIND-SEED-009", title: "High severity remediation tracking weakness", description: "Remediation evidence is incomplete for the ineffective control scenario.", severity: "HIGH", recommendation: "Define owner review and closure evidence expectations.", ownerId: "usr-005", targetDate: dt(30), status: "OPEN", createdAt: dt(-1), updatedAt: dt(-1) } });


 const providers = [
    ["tp-prov-001", "TPP-001", "North Quay Technology Services Ltd", "North Quay Tech", "Ireland", "NON_CRITICAL", "LOW", "usr-006"],
    ["tp-prov-002", "TPP-002", "Riverbank Processing Ltd", "Riverbank Processing", "Ireland", "IMPORTANT", "MEDIUM", "usr-006"],
    ["tp-prov-003", "TPP-003", "Harbour Cloud Operations Ltd", "Harbour Cloud", "Netherlands", "CRITICAL", "HIGH", "usr-006"],
  ] as const;
  for (const [id, providerReference, legalName, tradingName, country, criticality, riskTier, relationshipOwnerId] of providers) await db.thirdPartyProvider.create({ data: { id, providerReference, legalName, tradingName, country, criticality, riskTier, relationshipOwnerId, active: true, createdAt: now, updatedAt: now } });

  const services = [
    ["tp-svc-001", "TPS-001", "tp-prov-001", "Facilities portal", "Non-critical workplace support portal.", "Workplace operations", "NON_CRITICAL", "Ireland", false, "LOW", "NOT_REQUIRED", -40, 80, -400, 220, "usr-006"],
    ["tp-svc-002", "TPS-002", "tp-prov-002", "Customer notification gateway", "Important customer message delivery service.", "Customer communications", "IMPORTANT", "Ireland", true, "MEDIUM", "APPROVED", -30, 25, -300, 160, "usr-006"],
    ["tp-svc-003", "TPS-003", "tp-prov-003", "Core payments cloud", "Critical cloud runtime for synthetic payment processing.", "Payments operations", "CRITICAL", "EU", true, "HIGH", "TESTED", -20, 60, -500, 365, "usr-006"],
    ["tp-svc-004", "TPS-004", "tp-prov-003", "Customer identity platform", "Critical identity service with missing exit-plan evidence.", "Digital identity", "CRITICAL", "EU", true, "CRITICAL", "NOT_STARTED", -180, -5, -420, 45, "usr-002"],
    ["tp-svc-005", "TPS-005", "tp-prov-003", "Archive storage service", "Critical archive storage with outdated exit plan.", "Records retention", "CRITICAL", "EU", true, "HIGH", "OUTDATED", -300, -20, -600, -3, "usr-006"],
  ] as const;
  for (const [id, serviceReference, providerId, serviceName, serviceDescription, supportedBusinessFunction, serviceCriticality, dataLocation, subcontractingUsed, concentrationRiskLevel, exitPlanStatus, lastReviewOffset, nextReviewOffset, startOffset, endOffset, ownerId] of services) await db.thirdPartyService.create({ data: { id, serviceReference, providerId, serviceName, serviceDescription, supportedBusinessFunction, serviceCriticality, dataLocation, subcontractingUsed, concentrationRiskLevel, exitPlanStatus, lastReviewDate: dt(lastReviewOffset), nextReviewDate: dt(nextReviewOffset), contractStartDate: dt(startOffset), contractEndDate: dt(endOffset), ownerId, createdAt: now, updatedAt: now } });
  await db.thirdPartyControlLink.create({ data: { id: "tpcl-001", serviceId: "tp-svc-003", controlId: "ctl-010", mappingRationale: "Critical service review mapped to provider oversight control.", createdAt: now } });
  await db.thirdPartyControlLink.create({ data: { id: "tpcl-002", serviceId: "tp-svc-004", controlId: "ctl-011", mappingRationale: "Missing exit plan affects exit-plan review control.", createdAt: now } });
  await db.thirdPartyEvidenceLink.create({ data: { id: "tpel-001", serviceId: "tp-svc-003", evidenceSubmissionId: "evsub-010-v1", linkageRationale: "Contract evidence retained for critical provider review.", createdAt: now } });
  await db.thirdPartyReview.create({ data: { id: "tprev-001", serviceId: "tp-svc-003", reviewerId: "usr-005", reviewDate: dt(-20), overallResult: "SATISFACTORY", findingsSummary: "Synthetic critical service review completed with tested exit plan.", nextReviewDate: dt(60), createdAt: now, updatedAt: now } });
  await db.thirdPartyReview.create({ data: { id: "tprev-002", serviceId: "tp-svc-004", reviewerId: "usr-005", reviewDate: dt(-180), overallResult: "UNSATISFACTORY", findingsSummary: "Exit plan not started and concentration risk remains critical.", nextReviewDate: dt(-5), createdAt: now, updatedAt: now } });

  const incidents = [
    ["inc-001", "INC-001", "Detected authentication latency", "Synthetic detected incident awaiting triage.", "Customer identity platform", "Digital identity", "MEDIUM", "DETECTED", -1, null, null, null, null, "UNKNOWN", "", "NOT_ASSESSED", ""],
    ["inc-002", "INC-002", "Payment queue degradation", "Synthetic incident under investigation.", "Core payments cloud", "Payments operations", "HIGH", "INVESTIGATING", -3, -2, null, null, null, "CONFIGURATION_ERROR", "Queue threshold configuration requires review.", "POTENTIALLY_REPORTABLE", "Customer impact is still being assessed internally."],
    ["inc-003", "INC-003", "Archive restore delay", "Synthetic contained incident.", "Archive storage service", "Records retention", "LOW", "CONTAINED", -6, -5, -3, null, null, "INFRASTRUCTURE_FAILURE", "Storage restore capacity was constrained.", "NOT_REPORTABLE", "No customer-facing impact identified."],
    ["inc-004", "INC-004", "Notification gateway outage", "Synthetic recovered incident awaiting closure.", "Customer notification gateway", "Customer communications", "HIGH", "RECOVERED", -8, -7, -6, -4, null, "THIRD_PARTY_FAILURE", "Provider routing failure caused delayed messages.", "POTENTIALLY_REPORTABLE", "Internal assessment retained for management review."],
    ["inc-005", "INC-005", "Scenario test communications failure", "Closed synthetic lessons-learned incident.", "Business continuity exercise", "Resilience testing", "MEDIUM", "CLOSED", -20, -19, -18, -16, -14, "PROCESS_FAILURE", "Runbook contact list was stale.", "NOT_REPORTABLE", "Internal incident only; no external submission made."],
  ] as const;
  for (const [id, incidentReference, title, description, affectedService, businessFunction, severity, status, detectedOffset, triagedOffset, containedOffset, recoveredOffset, closedOffset, rootCauseCategory, rootCauseSummary, reportingAssessment, reportingRationale] of incidents) await db.iCTIncident.create({ data: { id, incidentReference, title, description, affectedService, businessFunction, severity, status, detectedAt: dt(detectedOffset), triagedAt: triagedOffset === null ? null : dt(triagedOffset), containedAt: containedOffset === null ? null : dt(containedOffset), recoveredAt: recoveredOffset === null ? null : dt(recoveredOffset), closedAt: closedOffset === null ? null : dt(closedOffset), ownerId: "usr-001", reportedById: "usr-004", businessImpact: "Synthetic business impact assessment for demo workflow.", customerImpact: severity === "HIGH" ? "Potential delayed customer-facing processing." : "No material customer impact recorded.", dataImpact: "No real data involved; synthetic metadata only.", rootCauseCategory, rootCauseSummary, reportingAssessment, reportingRationale, createdAt: now, updatedAt: now } });
  await db.incidentControlLink.create({ data: { id: "ictrl-001", incidentId: "inc-002", controlId: "ctl-004", relationshipType: "CONTROL_FAILED", createdAt: now } });
  await db.incidentAction.create({ data: { id: "iact-001", incidentId: "inc-004", actionReference: "IACT-001", title: "Confirm provider recovery evidence", description: "Collect recovery confirmation and internal reporting assessment rationale.", ownerId: "usr-001", status: "COMPLETED", targetDate: dt(-3), completedAt: dt(-3), completionSummary: "Provider recovery evidence recorded.", mandatory: true, createdAt: now, updatedAt: now } });
  await db.incidentEvidenceLink.create({ data: { id: "iel-001", incidentId: "inc-004", evidenceSubmissionId: "evsub-009-v1", linkageRationale: "Approved evidence supports closure readiness.", createdAt: now } });

  const gaps = [
    ["gap-001", "GAP-001", "Medium evidence review gap", "Rejected evidence requires owner remediation.", "EVIDENCE_REVIEW", null, null, "evreq-007", null, null, "obl-007", "ctl-007", "MEDIUM", "Delayed resilience test evidence.", "OPEN", "usr-002", "usr-004", -5, 25, null, null, null, null, null, null],
    ["gap-002", "GAP-002", "High access recertification gap", "Assessment showed partial effectiveness.", "CONTROL_ASSESSMENT", "ass-002", null, null, null, null, "obl-002", "ctl-002", "HIGH", "Privileged access review may miss stale access.", "PLANNED", "usr-003", "usr-005", -10, 20, null, null, null, null, null, null],
    ["gap-003", "GAP-003", "Remediation tracker weakness", "Finding requires tracked remediation and closure evidence.", "ASSESSMENT_FINDING", "ass-009", "find-009", null, null, null, "obl-009", "ctl-009", "HIGH", "Control remediation may not be evidenced consistently.", "IN_PROGRESS", "usr-005", "usr-005", -8, 18, null, null, null, null, null, null],
    ["gap-004", "GAP-004", "Awaiting approved closure evidence", "Remediation complete but evidence link pending.", "CONTROL_ASSESSMENT", "ass-003", null, null, null, null, "obl-003", "ctl-003", "MEDIUM", "Backup restoration evidence not yet attached.", "AWAITING_EVIDENCE", "usr-003", "usr-005", -15, 10, null, null, null, null, null, null],
    ["gap-005", "GAP-005", "Ready for independent closure", "Closure evidence submitted for review.", "CONTROL_ASSESSMENT", "ass-021", null, null, null, null, "obl-008", "ctl-008", "HIGH", "Assessment exceptions require independent approval.", "READY_FOR_REVIEW", "usr-001", "usr-005", -12, 15, "usr-001", -1, "Actions completed and evidence linked for independent closure.", null, null, null],
    ["gap-006", "GAP-006", "Closed scenario-test remediation", "Synthetic closed gap with approved review.", "CONTROL_ASSESSMENT", "ass-004", null, null, null, null, "obl-004", "ctl-004", "LOW", "Incident classification improvement completed.", "CLOSED", "usr-001", "usr-005", -30, -5, "usr-001", -8, "Closure approved after evidence review.", "usr-005", -7, null],
    ["gap-007", "GAP-007", "Accepted residual reporting risk", "Management accepted residual risk with review date.", "MANUAL", null, null, null, null, null, "obl-006", "ctl-006", "MEDIUM", "Incident evidence retention remains manual during tooling rollout.", "ACCEPTED_RISK", "usr-004", "usr-001", -20, 40, null, null, null, null, null, 45],
    ["gap-008", "GAP-008", "Overdue critical exit-plan gap", "Critical third-party service has no tested exit plan.", "THIRD_PARTY_REVIEW", null, null, null, null, "tp-svc-004", "obl-011", "ctl-011", "CRITICAL", "Exit from critical identity provider is not demonstrably ready.", "IN_PROGRESS", "usr-006", "usr-005", -40, -2, null, null, null, null, null, null],
    ["gap-009", "GAP-009", "Incident root-cause remediation", "Payment incident indicates systemic configuration weakness.", "ICT_INCIDENT", null, null, null, "inc-002", null, "obl-004", "ctl-004", "CRITICAL", "Incident recurrence may affect critical operations.", "OPEN", "usr-001", "usr-004", -3, 12, null, null, null, null, null, null],
  ] as const;
  for (const [id, gapReference, title, description, sourceType, sourceAssessmentId, sourceFindingId, sourceEvidenceRequestId, sourceIncidentId, sourceThirdPartyServiceId, obligationId, controlId, riskSeverity, businessImpact, status, ownerId, identifiedById, identifiedOffset, targetOffset, closureSubmittedById, closureSubmittedOffset, closureSummary, closedById, closedOffset, riskReviewOffset] of gaps) await db.complianceGap.create({ data: { id, gapReference, title, description, sourceType, sourceAssessmentId, sourceFindingId, sourceEvidenceRequestId, sourceIncidentId, sourceThirdPartyServiceId, obligationId, controlId, riskSeverity, businessImpact, status, ownerId, identifiedById, identifiedAt: dt(identifiedOffset), targetDate: dt(targetOffset), closureSubmittedById, closureSubmittedAt: closureSubmittedOffset === null ? null : dt(closureSubmittedOffset), closureSummary, acceptedRiskReason: status === "ACCEPTED_RISK" ? "Accepted for demo with scheduled management review." : null, acceptedRiskById: status === "ACCEPTED_RISK" ? "usr-005" : null, acceptedRiskAt: status === "ACCEPTED_RISK" ? dt(-10) : null, riskReviewDate: riskReviewOffset === null ? null : dt(riskReviewOffset), closedById, closedAt: closedOffset === null ? null : dt(closedOffset), createdAt: now, updatedAt: now } });
  const actions = [["ra-001", "ACT-001", "gap-002", "Document remediation plan", "IN_PROGRESS", "HIGH", 20, null, null], ["ra-002", "ACT-002", "gap-003", "Define remediation evidence standard", "BLOCKED", "HIGH", 10, null, null], ["ra-003", "ACT-003", "gap-005", "Complete assessment remediation", "COMPLETED", "HIGH", -2, -2, "Evidence and management response completed."], ["ra-004", "ACT-004", "gap-008", "Draft critical service exit plan", "IN_PROGRESS", "CRITICAL", -2, null, null]] as const;
  for (const [id, actionReference, gapId, title, status, priority, targetOffset, completedOffset, completionSummary] of actions) await db.remediationAction.create({ data: { id, actionReference, gapId, title, description: `${title} for deterministic Sprint 3 scenario.`, ownerId: "usr-006", status, priority, targetDate: dt(targetOffset), startedAt: String(status) !== "NOT_STARTED" ? dt(-8) : null, completedAt: completedOffset === null ? null : dt(completedOffset), completionSummary, cancellationReason: null, mandatory: true, createdById: "usr-001", createdAt: now, updatedAt: now } });
  await db.gapEvidenceLink.create({ data: { id: "gel-001", gapId: "gap-005", evidenceSubmissionId: "evsub-009-v1", linkageRationale: "Approved evidence supports closure review.", createdAt: now } });
  await db.gapReview.create({ data: { id: "grev-001", gapId: "gap-006", reviewerId: "usr-005", decision: "APPROVE_CLOSURE", reviewComment: "Closure evidence sufficient for demo.", reviewedAt: dt(-7), createdAt: dt(-7) } });
  for (let i = 1; i <= 32; i++) {
    await prisma.auditEvent.create({ data: { id: `aud-${String(i).padStart(3,"0")}`, entityType: i % 2 === 0 ? "Control" : "RegulatoryObligation", entityId: i % 2 === 0 ? `ctl-${String(i).padStart(3,"0")}` : `obl-${String(i).padStart(3,"0")}`, action: i % 3 === 0 ? "Reviewed" : "Seeded", actorId: users[(i - 1) % users.length][0], summary: "Deterministic Sprint 1 audit preview event for demonstration data.", createdAt: dt(-i) } });
  }
}

main().finally(async () => prisma.$disconnect());
