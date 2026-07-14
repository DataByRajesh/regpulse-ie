import Link from "next/link";
import { clsx } from "clsx";
import { BarChart3, ClipboardCheck, FileText, Gauge, Settings, ShieldAlert, Users, Building2, AlertTriangle, FolderCheck, LogIn } from "lucide-react";
import { DISCLAIMER } from "@/lib/format";
import { signOutAction } from "@/lib/auth-actions";
import type { SessionUser } from "@/lib/auth";
import { roleLabel } from "@/lib/auth";

const nav = [
  ["Overview", "/dashboard", Gauge], ["Obligations", "/obligations", FileText], ["Controls", "/controls", ClipboardCheck], ["Evidence", "/evidence", FolderCheck], ["Assessments", "/assessments", BarChart3], ["Gaps", "/gaps", ShieldAlert], ["ICT Incidents", "/incidents", AlertTriangle], ["Third Parties", "/third-parties", Building2], ["Reports", "/reports", Users], ["Settings", "/settings", Settings],
] as const;

export function AppShell({ children, currentUser }: { children: React.ReactNode; currentUser?: SessionUser | null }) {
  return <div className="min-h-screen bg-slate-50 text-slate-950"><aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block"><Link href="/dashboard" className="block"><div className="text-lg font-semibold">RegPulse IE</div><div className="mt-1 text-xs text-slate-500">DORA operations workspace</div></Link><nav className="mt-8 space-y-1">{nav.map(([label, href, Icon]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-950"><Icon className="h-4 w-4" aria-hidden="true" />{label}</Link>)}</nav></aside><div className="lg:pl-64"><header className="border-b border-slate-200 bg-white px-4 py-3 lg:px-8"><div className="flex flex-wrap items-center justify-between gap-3"><Link href="/dashboard" className="font-semibold lg:hidden">RegPulse IE</Link><p className="max-w-4xl text-xs text-slate-600">{DISCLAIMER}</p>{currentUser ? <div className="flex items-center gap-2 text-xs"><span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">{currentUser.name}</span><Badge>{roleLabel(currentUser.role)}</Badge><form action={signOutAction}><button className="rounded-md border border-slate-200 px-2 py-1 text-slate-600 hover:border-slate-400">Sign out</button></form></div> : <Link href="/login" className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"><LogIn className="h-3.5 w-3.5" /> Sign in</Link>}</div><nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">{nav.map(([label, href]) => <Link key={href} href={href} className="whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs">{label}</Link>)}</nav></header><main className="px-4 py-6 lg:px-8">{children}</main></div></div>;
}

export function PageHeader({ title, eyebrow, description }: { title: string; eyebrow?: string; description?: string }) {
  return <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{eyebrow}</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">{title}</h1>{description ? <p className="mt-2 max-w-3xl text-sm text-slate-600">{description}</p> : null}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={clsx("inline-flex rounded-md px-2 py-1 text-xs font-medium", tone === "success" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200", tone === "warning" && "bg-amber-50 text-amber-800 ring-1 ring-amber-200", tone === "danger" && "bg-rose-50 text-rose-700 ring-1 ring-rose-200", tone === "neutral" && "bg-slate-100 text-slate-700 ring-1 ring-slate-200")}>{children}</span>;
}

export function MetricCard({ label, value, helper }: { label: string; value: number | string; helper?: string }) {
  return <div className="rounded-md border border-slate-200 bg-white p-4"><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-2xl font-semibold text-slate-950">{value}</div>{helper ? <div className="mt-1 text-xs text-slate-500">{helper}</div> : null}</div>;
}

export function DataTable({ children }: { children: React.ReactNode }) { return <div className="overflow-x-auto rounded-md border border-slate-200 bg-white"><table className="min-w-full divide-y divide-slate-200 text-sm">{children}</table></div>; }
export function Th({ children }: { children: React.ReactNode }) { return <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{children}</th>; }
export function Td({ children }: { children: React.ReactNode }) { return <td className="px-3 py-3 align-top text-slate-700">{children}</td>; }

export function EmptyState({ title, body }: { title: string; body: string }) { return <div className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="text-base font-semibold">{title}</h2><p className="mt-2 text-sm text-slate-600">{body}</p></div>; }