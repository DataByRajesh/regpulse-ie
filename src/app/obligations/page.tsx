import Link from "next/link";
import { FilterBar } from "@/components/filters";
import { Badge, DataTable, EmptyState, PageHeader, Td, Th } from "@/components/ui";
import { parseObligationFilters } from "@/lib/filters";
import { getObligations, getReferenceData } from "@/lib/queries";
import { badgeTone, formatDate, obligationPriorityLabels, obligationStatusLabels } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ObligationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = parseObligationFilters(params);
  const [{ domains, users }, obligations] = await Promise.all([getReferenceData(), getObligations(filters)]);
  return <><PageHeader eyebrow="Obligations" title="DORA obligation library" description="Simplified internal interpretations for browsing, mapping and ownership review." /><FilterBar fields={[{ name: "search", label: "Search" }, { name: "domain", label: "Domain", options: domains.map((d) => ({ value: d.id, label: d.name })) }, { name: "priority", label: "Priority", options: Object.entries(obligationPriorityLabels).map(([value,label]) => ({ value, label })) }, { name: "status", label: "Status", options: Object.entries(obligationStatusLabels).map(([value,label]) => ({ value, label })) }, { name: "owner", label: "Owner", options: users.map((u) => ({ value: u.id, label: u.name })) }, { name: "linked", label: "Mapping", options: [{ value: "linked", label: "Linked" }, { value: "unlinked", label: "Unlinked" }] }]} />{obligations.length === 0 ? <EmptyState title="No obligations match these filters" body="Clear filters or run the deterministic seed again." /> : <DataTable><thead><tr><Th>Reference</Th><Th>Title</Th><Th>Domain</Th><Th>Priority</Th><Th>Status</Th><Th>Owner</Th><Th>Controls</Th><Th>Updated</Th></tr></thead><tbody className="divide-y divide-slate-100">{obligations.map((item) => <tr key={item.id}><Td><Link className="font-medium text-teal-700" href={`/obligations/${item.id}`}>{item.reference}</Link></Td><Td>{item.title}</Td><Td>{item.domain.name}</Td><Td><Badge tone={badgeTone(item.priority)}>{obligationPriorityLabels[item.priority]}</Badge></Td><Td><Badge tone={badgeTone(item.status)}>{obligationStatusLabels[item.status]}</Badge></Td><Td>{item.owner.name}</Td><Td>{item.controlMappings.length}</Td><Td>{formatDate(item.updatedAt)}</Td></tr>)}</tbody></DataTable>}</>;
}