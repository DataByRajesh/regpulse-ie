"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { evidenceHealthLabels } from "@/lib/format";

export function ObligationDomainChart({ data }: { data: { name: string; obligations: number }[] }) {
  return <div className="h-72 rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-sm font-semibold">Obligations by domain</h2><ResponsiveContainer width="100%" height="88%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={80} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="obligations" fill="#0f766e" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>;
}

export function EvidenceHealthChart({ data }: { data: { name: string; requests: number }[] }) {
  const rows = data.map((item) => ({ ...item, label: evidenceHealthLabels[item.name] ?? item.name }));
  return <div className="h-72 rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-sm font-semibold">Evidence by health state</h2><ResponsiveContainer width="100%" height="88%"><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={80} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="requests" fill="#2563eb" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>;
}
