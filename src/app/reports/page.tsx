import Link from "next/link";
import { Download } from "lucide-react";
import { Badge, MetricCard, PageHeader } from "@/components/ui";
import { getReportPayload, REPORT_DEFINITIONS } from "@/lib/reports";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const reports = await Promise.all(REPORT_DEFINITIONS.map((definition) => getReportPayload(definition.id)));
  const totalRows = reports.reduce((sum, report) => sum + report.rows.length, 0);
  const generatedAt = reports[0]?.generatedAt ? new Date(reports[0].generatedAt).toLocaleString("en-IE", { timeZone: "Europe/Dublin" }) : "-";

  return <>
    <PageHeader eyebrow="Sprint 4 reporting" title="Management report pack" description="Export-ready resilience, risk and audit reports for final portfolio sign-off." />
    <section className="mb-6 grid gap-3 md:grid-cols-4">
      <MetricCard label="Reports" value={reports.length} helper="CSV, JSON and Markdown" />
      <MetricCard label="Rows packaged" value={totalRows} helper="From deterministic seed data" />
      <MetricCard label="Audit-ready domains" value="7" helper="Evidence, gaps, incidents and third parties" />
      <MetricCard label="Generated" value={generatedAt} helper="Europe/Dublin display" />
    </section>
    <section className="grid gap-3 xl:grid-cols-2">
      {reports.map((report) => <article key={report.id} className="rounded-md border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">{report.title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">{report.description}</p>
          </div>
          <Badge tone="success">{report.rows.length} rows</Badge>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {report.summaryCards.map((card) => <div key={card.label} className="rounded-md bg-slate-50 p-3">
            <div className="text-xs text-slate-500">{card.label}</div>
            <div className="mt-1 text-lg font-semibold text-slate-950">{card.value}</div>
          </div>)}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {["csv", "json", "md"].map((format) => <Link key={format} href={`/reports/export?report=${report.id}&format=${format}`} className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-teal-300 hover:text-slate-950">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> {format.toUpperCase()} export
          </Link>)}
        </div>
      </article>)}
    </section>
  </>;
}
