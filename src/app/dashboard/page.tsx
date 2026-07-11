import { ObligationDomainChart } from "@/components/charts";
import { MetricCard, PageHeader, Badge } from "@/components/ui";
import { getDashboardData } from "@/lib/queries";
import { effectivenessLabels, badgeTone } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const metrics = data.summary;
  return <><PageHeader eyebrow="Overview" title="Operational resilience dashboard" description="Live Sprint 1 metrics from deterministic synthetic seed data. Readiness language avoids compliance scoring." /><section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Total obligations" value={metrics.totalObligations} /><MetricCard label="Obligations mapped" value={metrics.obligationsMapped} helper="Ready for review where coverage is evidenced" /><MetricCard label="Action required" value={metrics.obligationsRequiringAction} /><MetricCard label="Active controls" value={metrics.activeControls} /><MetricCard label="Controls needing review" value={metrics.controlsNeedingReview} /><MetricCard label="Controls not assessed" value={metrics.controlsNotAssessed} /><MetricCard label="Ineffective controls" value={metrics.ineffectiveControls} /><MetricCard label="Upcoming reviews" value={metrics.upcomingAssessmentReviews} helper="Next 45 days" /></section><section className="mt-6 grid gap-4 xl:grid-cols-[2fr_1fr]"><ObligationDomainChart data={data.byDomain} /><div className="rounded-md border border-slate-200 bg-white p-4"><h2 className="text-sm font-semibold">Controls by effectiveness</h2><div className="mt-4 space-y-3">{data.byEffectiveness.map((row) => <div key={row.name} className="flex items-center justify-between gap-3"><Badge tone={badgeTone(row.name)}>{effectivenessLabels[row.name]}</Badge><span className="font-mono text-sm">{row.controls}</span></div>)}</div></div></section></>;
}