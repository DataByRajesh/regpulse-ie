import type { SessionUser } from "./auth";

const buckets = new Map<string, { count: number; resetAt: number }>();

export function enforceMutationRateLimit(user: SessionUser, action: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const key = `${user.id}:${action}`;
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (current.count >= limit) throw new Error("Too many mutation attempts. Wait a minute and try again.");
  current.count += 1;
}