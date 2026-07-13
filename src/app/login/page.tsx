import { redirect } from "next/navigation";
import { signInAction } from "@/lib/auth-actions";
import { getSessionUser, roleForUser, roleLabel } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { Badge, PageHeader } from "@/components/ui";

export default async function LoginPage() {
  const current = await getSessionUser();
  if (current) redirect("/dashboard");
  const users = await getPrisma().user.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return <>
    <PageHeader eyebrow="Phase 2 identity" title="Choose a RegPulse role" description="Signed demo sessions bind each mutation to a server-side actor and role for audit history and RBAC checks." />
    <form action={signInAction} className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {users.map((user) => {
        const role = roleForUser(user);
        return <button key={user.id} name="userId" value={user.id} className="rounded-md border border-slate-200 bg-white p-4 text-left hover:border-slate-400">
          <span className="text-sm font-semibold text-slate-950">{user.name}</span>
          <span className="mt-2 block"><Badge>{roleLabel(role)}</Badge></span>
          <span className="mt-3 block text-xs text-slate-500">{user.department}</span>
        </button>;
      })}
    </form>
  </>;
}