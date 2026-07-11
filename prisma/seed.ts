import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const now = new Date("2026-01-15T09:00:00.000Z");
const day = 24 * 60 * 60 * 1000;
const dt = (offset: number) => new Date(now.getTime() + offset * day);

async function main() {
  await prisma.auditEvent.deleteMany();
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
    await prisma.controlAssessment.create({ data: { id: `ass-${String(ctl).padStart(3,"0")}`, controlId: `ctl-${String(ctl).padStart(3,"0")}`, assessmentDate: dt(-30 + ctl), assessorId: "usr-005", designEffectiveness: result, operatingEffectiveness: result, overallResult: result, findingsSummary: result === "SATISFACTORY" ? "No material exceptions in synthetic assessment." : "Synthetic exceptions require owner review and tracked remediation.", nextReviewDate: dt(nextOffset), createdAt: now, updatedAt: now } });
  }

  for (let i = 1; i <= 12; i++) {
    await prisma.auditEvent.create({ data: { id: `aud-${String(i).padStart(3,"0")}`, entityType: i % 2 === 0 ? "Control" : "RegulatoryObligation", entityId: i % 2 === 0 ? `ctl-${String(i).padStart(3,"0")}` : `obl-${String(i).padStart(3,"0")}`, action: i % 3 === 0 ? "Reviewed" : "Seeded", actorId: users[(i - 1) % users.length][0], summary: "Deterministic Sprint 1 audit preview event for demonstration data.", createdAt: dt(-i) } });
  }
}

main().finally(async () => prisma.$disconnect());