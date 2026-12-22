// AI calls per user per day, all kinds together, so a public demo can't run
// up the API bill.
export const DAILY_AI_LIMIT = 10;

// AI calls per address per day, whatever accounts they come from. Without it one
// visitor with five accounts could use up the whole app's allowance (50).
export const DAILY_AI_LIMIT_PER_IP = 20;

export type AiKind = "feedback" | "paint-scan" | "recipe" | "box-scan";

// Counted per calendar day in UTC
export function startOfUtcDay(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function remainingRequests(usedToday: number, limit = DAILY_AI_LIMIT): number {
  return Math.max(0, limit - usedToday);
}

// `countIncludingThis` is how many requests were made today up to and including
// the one being checked. The request is allowed if that is still within the limit.
export function isWithinLimit(countIncludingThis: number, limit = DAILY_AI_LIMIT): boolean {
  return countIncludingThis <= limit;
}

// New accounts (sign-ups and demos together) from one address per hour
export const ACCOUNTS_PER_IP_PER_HOUR = 5;

// Vercel replaces any x-forwarded-for the client sends with the client's own
// address, so the first entry can be trusted there. Null outside Vercel.
export function clientIp(headers: Headers): string | null {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || null;
}
