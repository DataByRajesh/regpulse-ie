import Link from "next/link";

export default function NotFound() {
  return <div className="rounded-md border border-slate-200 bg-white p-8"><h1 className="text-xl font-semibold">Record not found</h1><p className="mt-2 text-sm text-slate-600">The requested RegPulse IE record is not available in the Sprint 1 seed data.</p><Link href="/dashboard" className="mt-4 inline-flex rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">Return to dashboard</Link></div>;
}