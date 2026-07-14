"use server";

import { redirect } from "next/navigation";
import { getPrisma } from "./prisma";
import { clearSessionCookie, createSessionCookie } from "./auth";
import { logEvent } from "./logging";

export async function signInAction(formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  const user = await getPrisma().user.findUnique({ where: { id: userId } });
  if (!user?.active) throw new Error("Choose an active RegPulse user.");
  await createSessionCookie(user.id);
  logEvent("info", "session.created", { actorId: user.id });
  redirect("/dashboard");
}

export async function signOutAction() {
  await clearSessionCookie();
  logEvent("info", "session.cleared");
  redirect("/login");
}