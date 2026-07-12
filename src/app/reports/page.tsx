import Link from "next/link";
import { PageHeader } from "@/components/ui";

const previews = [
  ["Open gap report", "/gaps?status=OPEN", "Open and in-flight compliance gaps with owners, target dates and remediation progress."],
  ["Remediation report", "/gaps?overdue=true", "Overdue and blocked remediation actions for management review."],
  ["ICT incident summary", "/incidents?openClosed=open", "Open incidents, recovery state and internal reporting assessment."],
  ["Third-party risk summary", "/third-parties?openGaps=true", "Critical services, exit-plan health, concentration risk and open gaps."],
  ["Management readiness summary", "/dashboard", "Operational readiness labels across evidence, assessments, gaps, incidents and third parties."],
] as const;

export default function ReportsPage() {
  return <><PageHeader eyebrow="Reports preview" title="Management reporting previews" description="Sprint 3 previews report views only. Functional exports and portfolio packaging remain out of scope until Sprint 4." /><section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{previews.map(([title, href, body]) => <Link key={title} href={href} className="rounded-md border border-slate-200 bg-white p-4 hover:border-teal-300"><h2 className="text-sm font-semibold text-slate-950">{title}</h2><p className="mt-2 text-sm text-slate-600">{body}</p></Link>)}</section></>;
}
