import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getPrisma } from "./prisma";

export const SESSION_COOKIE = "regpulse_session";

export const roles = [
  "OPERATIONAL_RESILIENCE_ANALYST",
  "CONTROL_OWNER",
  "EVIDENCE_OWNER",
  "INDEPENDENT_REVIEWER",
  "TECHNOLOGY_RISK_MANAGER",
  "ADMINISTRATOR",
] as const;

export type RegPulseRole = (typeof roles)[number];
export type Permission =
  | "evidence:request"
  | "evidence:submit"
  | "evidence:review"
  | "assessment:start"
  | "assessment:submit"
  | "assessment:review"
  | "gap:write"
  | "gap:review"
  | "incident:write"
  | "third-party:write"
  | "admin:operate";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  department: string;
  role: RegPulseRole;
};

const roleByTitle: Record<string, RegPulseRole> = {
  "Operational Resilience Analyst": "OPERATIONAL_RESILIENCE_ANALYST",
  "Control Owner": "CONTROL_OWNER",
  "Evidence Owner": "EVIDENCE_OWNER",
  "Internal Reviewer": "INDEPENDENT_REVIEWER",
  "Technology Risk Manager": "TECHNOLOGY_RISK_MANAGER",
  Administrator: "ADMINISTRATOR",
  "Compliance Operations Analyst": "OPERATIONAL_RESILIENCE_ANALYST",
};

const permissionMap: Record<RegPulseRole, Permission[]> = {
  OPERATIONAL_RESILIENCE_ANALYST: ["evidence:request", "gap:write", "incident:write"],
  CONTROL_OWNER: ["evidence:request", "evidence:submit", "assessment:submit", "gap:write"],
  EVIDENCE_OWNER: ["evidence:submit"],
  INDEPENDENT_REVIEWER: ["evidence:review", "assessment:review", "gap:review"],
  TECHNOLOGY_RISK_MANAGER: ["evidence:request", "evidence:review", "assessment:start", "assessment:submit", "assessment:review", "gap:write", "gap:review", "incident:write", "third-party:write"],
  ADMINISTRATOR: ["evidence:request", "evidence:submit", "evidence:review", "assessment:start", "assessment:submit", "assessment:review", "gap:write", "gap:review", "incident:write", "third-party:write", "admin:operate"],
};

export function roleForUser(user: { roleTitle: string; email?: string }): RegPulseRole {
  if (user.email?.startsWith("admin@")) return "ADMINISTRATOR";
  return roleByTitle[user.roleTitle] ?? "EVIDENCE_OWNER";
}

export function roleLabel(role: RegPulseRole) {
  return role.toLowerCase().split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}

export function can(role: RegPulseRole, permission: Permission) {
  return permissionMap[role].includes(permission);
}

function secret() {
  return process.env.REGPULSE_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "regpulse-local-development-secret");
}

function sign(payload: string) {
  const key = secret();
  if (!key) throw new Error("REGPULSE_SESSION_SECRET is required for authenticated sessions.");
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function encodeSession(userId: string) {
  const payload = JSON.stringify({ userId, issuedAt: Date.now() });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function decodeSession(value: string | undefined) {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  if (expectedBuffer.length !== actualBuffer.length || !timingSafeEqual(expectedBuffer, actualBuffer)) return null;
  const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string; issuedAt?: number };
  if (!parsed.userId || !parsed.issuedAt) return null;
  if (Date.now() - parsed.issuedAt > 12 * 60 * 60 * 1000) return null;
  return parsed.userId;
}

export async function createSessionCookie(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSession(userId), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 12 * 60 * 60 });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const userId = decodeSession(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  const user = await getPrisma().user.findUnique({ where: { id: userId } });
  if (!user?.active) return null;
  return { id: user.id, name: user.name, email: user.email, roleTitle: user.roleTitle, department: user.department, role: roleForUser(user) };
}

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("Sign in to continue.");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireSessionUser();
  if (!can(user.role, permission)) throw new Error(`Role ${roleLabel(user.role)} cannot perform this action.`);
  return user;
}