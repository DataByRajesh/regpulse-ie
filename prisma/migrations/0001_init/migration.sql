-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "roleTitle" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegulatoryFramework" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "jurisdiction" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "effectiveDate" TIMESTAMP(3) NOT NULL,
    "sourceReference" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RegulatoryFramework_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegulatoryDomain" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "frameworkId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RegulatoryDomain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegulatoryObligation" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "requirementSummary" TEXT NOT NULL,
    "businessInterpretation" TEXT NOT NULL,
    "applicabilityNotes" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "frameworkId" TEXT NOT NULL,
    "domainId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RegulatoryObligation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Control" (
    "id" TEXT NOT NULL,
    "controlReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "controlType" TEXT NOT NULL,
    "operationType" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "effectiveness" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Control_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ObligationControlMapping" (
    "id" TEXT NOT NULL,
    "obligationId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "mappingRationale" TEXT NOT NULL,
    "coverageLevel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ObligationControlMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceRequirement" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "evidenceType" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "mandatory" BOOLEAN NOT NULL,
    "controlId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceRequest" (
    "id" TEXT NOT NULL,
    "requestReference" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "requestDescription" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "validityEndDate" TIMESTAMP(3),
    "requestedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceSubmission" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "submissionVersion" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sourceReference" TEXT NOT NULL,
    "evidenceDate" TIMESTAMP(3) NOT NULL,
    "submittedById" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "supersedesSubmissionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceReview" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "reviewComment" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidenceReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ControlAssessment" (
    "id" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "assessmentReference" TEXT NOT NULL,
    "assessmentDate" TIMESTAMP(3) NOT NULL,
    "assessmentPeriodStart" TIMESTAMP(3) NOT NULL,
    "assessmentPeriodEnd" TIMESTAMP(3) NOT NULL,
    "assessorId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedById" TEXT,
    "submittedById" TEXT,
    "approvedById" TEXT,
    "startedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "designEffectiveness" TEXT NOT NULL,
    "operatingEffectiveness" TEXT NOT NULL,
    "overallResult" TEXT NOT NULL,
    "findingsSummary" TEXT NOT NULL,
    "managementResponse" TEXT NOT NULL,
    "nextReviewDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ControlAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentEvidenceLink" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "linkageRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssessmentEvidenceLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentFinding" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "findingReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "recommendation" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "targetDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentFinding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceGap" (
    "id" TEXT NOT NULL,
    "gapReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceAssessmentId" TEXT,
    "sourceFindingId" TEXT,
    "sourceEvidenceRequestId" TEXT,
    "sourceIncidentId" TEXT,
    "sourceThirdPartyServiceId" TEXT,
    "obligationId" TEXT,
    "controlId" TEXT,
    "riskSeverity" TEXT NOT NULL,
    "businessImpact" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "identifiedById" TEXT NOT NULL,
    "identifiedAt" TIMESTAMP(3) NOT NULL,
    "targetDate" TIMESTAMP(3) NOT NULL,
    "closureSubmittedById" TEXT,
    "closureSubmittedAt" TIMESTAMP(3),
    "closureSummary" TEXT,
    "acceptedRiskReason" TEXT,
    "acceptedRiskById" TEXT,
    "acceptedRiskAt" TIMESTAMP(3),
    "riskReviewDate" TIMESTAMP(3),
    "closedById" TEXT,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceGap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RemediationAction" (
    "id" TEXT NOT NULL,
    "actionReference" TEXT NOT NULL,
    "gapId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "targetDate" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "completionSummary" TEXT,
    "cancellationReason" TEXT,
    "mandatory" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RemediationAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GapEvidenceLink" (
    "id" TEXT NOT NULL,
    "gapId" TEXT NOT NULL,
    "evidenceSubmissionId" TEXT NOT NULL,
    "linkageRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GapEvidenceLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GapReview" (
    "id" TEXT NOT NULL,
    "gapId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "reviewComment" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GapReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ICTIncident" (
    "id" TEXT NOT NULL,
    "incidentReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "affectedService" TEXT NOT NULL,
    "businessFunction" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "detectedAt" TIMESTAMP(3) NOT NULL,
    "triagedAt" TIMESTAMP(3),
    "containedAt" TIMESTAMP(3),
    "recoveredAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "ownerId" TEXT NOT NULL,
    "reportedById" TEXT NOT NULL,
    "businessImpact" TEXT NOT NULL,
    "customerImpact" TEXT NOT NULL,
    "dataImpact" TEXT NOT NULL,
    "rootCauseCategory" TEXT NOT NULL,
    "rootCauseSummary" TEXT NOT NULL,
    "reportingAssessment" TEXT NOT NULL,
    "reportingRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ICTIncident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentControlLink" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "relationshipType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IncidentControlLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentAction" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "actionReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "targetDate" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "completionSummary" TEXT,
    "mandatory" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IncidentAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentEvidenceLink" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "evidenceSubmissionId" TEXT NOT NULL,
    "linkageRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IncidentEvidenceLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThirdPartyProvider" (
    "id" TEXT NOT NULL,
    "providerReference" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "tradingName" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "criticality" TEXT NOT NULL,
    "riskTier" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "relationshipOwnerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThirdPartyProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThirdPartyService" (
    "id" TEXT NOT NULL,
    "serviceReference" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "serviceName" TEXT NOT NULL,
    "serviceDescription" TEXT NOT NULL,
    "supportedBusinessFunction" TEXT NOT NULL,
    "serviceCriticality" TEXT NOT NULL,
    "dataLocation" TEXT NOT NULL,
    "subcontractingUsed" BOOLEAN NOT NULL,
    "concentrationRiskLevel" TEXT NOT NULL,
    "exitPlanStatus" TEXT NOT NULL,
    "lastReviewDate" TIMESTAMP(3),
    "nextReviewDate" TIMESTAMP(3),
    "contractStartDate" TIMESTAMP(3) NOT NULL,
    "contractEndDate" TIMESTAMP(3),
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThirdPartyService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThirdPartyControlLink" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "mappingRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThirdPartyControlLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThirdPartyEvidenceLink" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "evidenceSubmissionId" TEXT NOT NULL,
    "linkageRationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThirdPartyEvidenceLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThirdPartyReview" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "reviewDate" TIMESTAMP(3) NOT NULL,
    "overallResult" TEXT NOT NULL,
    "findingsSummary" TEXT NOT NULL,
    "nextReviewDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThirdPartyReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "RegulatoryFramework_code_key" ON "RegulatoryFramework"("code");

-- CreateIndex
CREATE UNIQUE INDEX "RegulatoryDomain_code_key" ON "RegulatoryDomain"("code");

-- CreateIndex
CREATE UNIQUE INDEX "RegulatoryObligation_reference_key" ON "RegulatoryObligation"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Control_controlReference_key" ON "Control"("controlReference");

-- CreateIndex
CREATE UNIQUE INDEX "ObligationControlMapping_obligationId_controlId_key" ON "ObligationControlMapping"("obligationId", "controlId");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceRequirement_reference_key" ON "EvidenceRequirement"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceRequest_requestReference_key" ON "EvidenceRequest"("requestReference");

-- CreateIndex
CREATE UNIQUE INDEX "ControlAssessment_assessmentReference_key" ON "ControlAssessment"("assessmentReference");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentEvidenceLink_assessmentId_submissionId_key" ON "AssessmentEvidenceLink"("assessmentId", "submissionId");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentFinding_findingReference_key" ON "AssessmentFinding"("findingReference");

-- CreateIndex
CREATE UNIQUE INDEX "ComplianceGap_gapReference_key" ON "ComplianceGap"("gapReference");

-- CreateIndex
CREATE UNIQUE INDEX "RemediationAction_actionReference_key" ON "RemediationAction"("actionReference");

-- CreateIndex
CREATE UNIQUE INDEX "GapEvidenceLink_gapId_evidenceSubmissionId_key" ON "GapEvidenceLink"("gapId", "evidenceSubmissionId");

-- CreateIndex
CREATE UNIQUE INDEX "ICTIncident_incidentReference_key" ON "ICTIncident"("incidentReference");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentControlLink_incidentId_controlId_key" ON "IncidentControlLink"("incidentId", "controlId");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentAction_actionReference_key" ON "IncidentAction"("actionReference");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentEvidenceLink_incidentId_evidenceSubmissionId_key" ON "IncidentEvidenceLink"("incidentId", "evidenceSubmissionId");

-- CreateIndex
CREATE UNIQUE INDEX "ThirdPartyProvider_providerReference_key" ON "ThirdPartyProvider"("providerReference");

-- CreateIndex
CREATE UNIQUE INDEX "ThirdPartyService_serviceReference_key" ON "ThirdPartyService"("serviceReference");

-- CreateIndex
CREATE UNIQUE INDEX "ThirdPartyControlLink_serviceId_controlId_key" ON "ThirdPartyControlLink"("serviceId", "controlId");

-- CreateIndex
CREATE UNIQUE INDEX "ThirdPartyEvidenceLink_serviceId_evidenceSubmissionId_key" ON "ThirdPartyEvidenceLink"("serviceId", "evidenceSubmissionId");

-- AddForeignKey
ALTER TABLE "RegulatoryDomain" ADD CONSTRAINT "RegulatoryDomain_frameworkId_fkey" FOREIGN KEY ("frameworkId") REFERENCES "RegulatoryFramework"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegulatoryObligation" ADD CONSTRAINT "RegulatoryObligation_frameworkId_fkey" FOREIGN KEY ("frameworkId") REFERENCES "RegulatoryFramework"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegulatoryObligation" ADD CONSTRAINT "RegulatoryObligation_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "RegulatoryDomain"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegulatoryObligation" ADD CONSTRAINT "RegulatoryObligation_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Control" ADD CONSTRAINT "Control_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObligationControlMapping" ADD CONSTRAINT "ObligationControlMapping_obligationId_fkey" FOREIGN KEY ("obligationId") REFERENCES "RegulatoryObligation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObligationControlMapping" ADD CONSTRAINT "ObligationControlMapping_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceRequirement" ADD CONSTRAINT "EvidenceRequirement_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceRequest" ADD CONSTRAINT "EvidenceRequest_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "EvidenceRequirement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceRequest" ADD CONSTRAINT "EvidenceRequest_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceRequest" ADD CONSTRAINT "EvidenceRequest_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceRequest" ADD CONSTRAINT "EvidenceRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceSubmission" ADD CONSTRAINT "EvidenceSubmission_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "EvidenceRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceSubmission" ADD CONSTRAINT "EvidenceSubmission_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceReview" ADD CONSTRAINT "EvidenceReview_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "EvidenceSubmission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceReview" ADD CONSTRAINT "EvidenceReview_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlAssessment" ADD CONSTRAINT "ControlAssessment_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "Control"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ControlAssessment" ADD CONSTRAINT "ControlAssessment_assessorId_fkey" FOREIGN KEY ("assessorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentEvidenceLink" ADD CONSTRAINT "AssessmentEvidenceLink_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "ControlAssessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentEvidenceLink" ADD CONSTRAINT "AssessmentEvidenceLink_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "EvidenceSubmission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentFinding" ADD CONSTRAINT "AssessmentFinding_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "ControlAssessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentFinding" ADD CONSTRAINT "AssessmentFinding_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

