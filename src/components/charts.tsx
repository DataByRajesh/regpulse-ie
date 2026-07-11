"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ObligationDomainChart({ data }: { data: { name: string; obligations: number }[] }) {
  return <div className="h-72 rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-sm font-semibold">Obligations by domain</h2><ResponsiveContainer width="100%" height="88%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={80} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="obligations" fill="#0f766e" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>;
}