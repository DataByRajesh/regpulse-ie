"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

type Option = { label: string; value: string };

type Field = { name: string; label: string; options?: Option[] };

export function FilterBar({ fields }: { fields: Field[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, params.get(field.name) ?? ""])));
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => { if (value) next.set(key, value); });
    router.push(`?${next.toString()}`);
  }
  return <form onSubmit={submit} className="mb-4 grid gap-3 rounded-md border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-6">{fields.map((field) => <label key={field.name} className="text-xs font-medium text-slate-600"><span>{field.label}</span>{field.options ? <select value={values[field.name]} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm"><option value="">All</option>{field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input value={values[field.name]} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-2 text-sm" placeholder="Search" />}</label>)}<div className="flex items-end gap-2"><button className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white" type="submit">Apply</button><button className="rounded-md border border-slate-300 px-3 py-2 text-sm" type="button" onClick={() => { setValues(Object.fromEntries(fields.map((field) => [field.name, ""]))); router.push("?"); }}>Clear</button></div></form>;
}