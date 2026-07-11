"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="rounded-md border border-rose-200 bg-white p-6"><h1 className="text-lg font-semibold text-rose-700">Unable to load this workspace view</h1><p className="mt-2 text-sm text-slate-600">Try again after checking the local database seed.</p><button className="mt-4 rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white" onClick={reset}>Retry</button></div>;
}