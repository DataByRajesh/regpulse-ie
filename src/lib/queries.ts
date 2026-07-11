import type { Prisma } from "@prisma/client";
import { getPrisma } from "./prisma";
import { calculateDashboardSummary } from "./metrics";
import type { ControlFilters, ObligationFilters } from "./filters";

export async function getReferenceData() {
  const prisma = getPrisma();
  const [domains, users] = await Promise.all([
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return { domains, users };
}

export async function getDashboardData() {
  const prisma = getPrisma();
  const [obligations, controls, byDomain, byEffectiveness] = await Promise.all([
    prisma.regulatoryObligation.findMany({ include: { controlMappings: true } }),
    prisma.control.findMany({ include: { assessments: true } }),
    prisma.regulatoryDomain.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { obligations: true } } } }),
    prisma.control.groupBy({ by: ["effectiveness"], _count: { _all: true } }),
  ]);
  return { summary: calculateDashboardSummary(obligations, controls), byDomain: byDomain.map((domain) => ({ name: domain.name, obligations: domain._count.obligations })), byEffectiveness: byEffectiveness.map((item) => ({ name: item.effectiveness, controls: item._count._all })) };
}

export async function getObligations(filters: ObligationFilters) {
  const prisma = getPrisma();
  const where: Prisma.RegulatoryObligationWhereInput = {
    domainId: filters.domain,
    priority: filters.priority,
    status: filters.status,
    ownerId: filters.owner,
    OR: filters.search ? [
      { reference: { contains: filters.search } },
      { title: { contains: filters.search } },
      { requirementSummary: { contains: filters.search } },
    ] : undefined,
  };
  const rows = await prisma.regulatoryObligation.findMany({ where, orderBy: [{ priority: "desc" }, { reference: "asc" }], include: { domain: true, owner: true, controlMappings: true } });
  if (filters.linked === "linked") return rows.filter((row) => row.controlMappings.length > 0);
  if (filters.linked === "unlinked") return rows.filter((row) => row.controlMappings.length === 0);
  return rows;
}

export async function getObligation(id: string) {
  return getPrisma().regulatoryObligation.findUnique({ where: { id }, include: { framework: true, domain: true, owner: true, controlMappings: { include: { control: { include: { evidenceRequirements: true, owner: true } } } } } });
}

export async function getControls(filters: ControlFilters) {
  const prisma = getPrisma();
  return prisma.control.findMany({
    where: {
      ownerId: filters.owner,
      controlType: filters.controlType,
      operationType: filters.operationType,
      frequency: filters.frequency,
      status: filters.status,
      effectiveness: filters.effectiveness,
      OR: filters.search ? [
        { controlReference: { contains: filters.search } },
        { title: { contains: filters.search } },
        { objective: { contains: filters.search } },
      ] : undefined,
    },
    orderBy: { controlReference: "asc" },
    include: { owner: true, obligationMappings: true, assessments: { orderBy: { assessmentDate: "desc" }, take: 1 } },
  });
}

export async function getControl(id: string) {
  return getPrisma().control.findUnique({ where: { id }, include: { owner: true, evidenceRequirements: true, obligationMappings: { include: { obligation: { include: { domain: true } } } }, assessments: { include: { assessor: true }, orderBy: { assessmentDate: "desc" } } } });
}

export async function getAuditPreview(entityType: string, entityId: string) {
  return getPrisma().auditEvent.findMany({ where: { OR: [{ entityType, entityId }, { entityId }] }, include: { actor: true }, orderBy: { createdAt: "desc" }, take: 5 });
}