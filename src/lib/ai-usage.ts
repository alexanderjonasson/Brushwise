import "server-only";
import { headers } from "next/headers";
import { clientIp, DAILY_AI_LIMIT_PER_IP, isWithinLimit, remainingRequests, startOfUtcDay, type AiKind } from "./limits";
import { prisma } from "./prisma";

// A cap for the whole app per day, on top of the per-user limit. Anyone can
// create accounts on a public demo, so this keeps the total API cost bounded.
const globalDailyLimit = Number(process.env.AI_GLOBAL_DAILY_LIMIT ?? 50);

// How many requests are left today, shown on the pages
export async function remainingAiToday(userId: string): Promise<number> {
  const today = { gte: startOfUtcDay(new Date()) };
  const ip = clientIp(await headers());
  const [usedByUser, usedByAddress, usedByEveryone] = await Promise.all([
    prisma.aiRequest.count({ where: { userId, createdAt: today } }),
    ip ? prisma.aiRequest.count({ where: { ip, createdAt: today } }) : 0,
    prisma.aiRequest.count({ where: { createdAt: today } }),
  ]);
  return Math.min(
    remainingRequests(usedByUser),
    remainingRequests(usedByAddress, DAILY_AI_LIMIT_PER_IP),
    remainingRequests(usedByEveryone, globalDailyLimit),
  );
}

// Takes one request from today's allowance before the AI is called.
//
// Checking "is there one left?" and then saving the request would be two
// separate steps, so two requests at the same moment could both see "1 left"
// and both go through. Instead the request is saved first, and then the
// requests up to and including this one are counted. Every request is placed
// in the same fixed order (time, then id), so when two arrive together exactly
// one of them gets the last place. A request over the limit is removed again.
//
// Saved before the call, so a slow or failed call still counts.
export async function reserveAiRequest(userId: string, kind: AiKind): Promise<boolean> {
  const ip = clientIp(await headers()); // Null outside Vercel, e.g. local development
  const request = await prisma.aiRequest.create({ data: { userId, kind, ip } });
  // Addresses are personal data and only needed for today's count
  await prisma.aiRequest.updateMany({
    where: { ip: { not: null }, createdAt: { lt: startOfUtcDay(request.createdAt) } },
    data: { ip: null },
  });

  const upToThisOne = {
    AND: [
      { createdAt: { gte: startOfUtcDay(request.createdAt) } },
      {
        OR: [
          { createdAt: { lt: request.createdAt } },
          { createdAt: request.createdAt, id: { lte: request.id } },
        ],
      },
    ],
  };

  const [byUser, byAddress, byEveryone] = await Promise.all([
    prisma.aiRequest.count({ where: { userId, ...upToThisOne } }),
    ip ? prisma.aiRequest.count({ where: { ip, ...upToThisOne } }) : 0,
    prisma.aiRequest.count({ where: upToThisOne }),
  ]);

  if (
    isWithinLimit(byUser) &&
    isWithinLimit(byAddress, DAILY_AI_LIMIT_PER_IP) &&
    isWithinLimit(byEveryone, globalDailyLimit)
  ) {
    return true;
  }

  await prisma.aiRequest.delete({ where: { id: request.id } });
  return false;
}

export const LIMIT_REACHED = "No AI requests are left for today. Try again tomorrow.";
