// Sign-in runs as a server action, past Better Auth's rate limit. So wrong
// passwords are counted here, per email, in the database (memory is lost
// between serverless calls). Per email and not per address: guessing from many
// addresses is stopped too, at the cost that someone can lock an account for a while.
import "server-only";
import { prisma } from "./prisma";

export const MAX_FAILED_SIGN_INS = 5;
const WINDOW_MS = 15 * 60_000;

// Counts the attempt as failed before the password is checked, and says whether
// it may go on. Counting first and saving afterwards would let many guesses
// sent at the same moment all pass. A successful sign-in clears the rows again.
export async function reserveSignInAttempt(email: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - WINDOW_MS);
  const [, attempt] = await prisma.$transaction([
    prisma.signInFailure.deleteMany({ where: { createdAt: { lte: windowStart } } }),
    prisma.signInFailure.create({ data: { email } }),
  ]);
  const attempts = await prisma.signInFailure.count({ where: { email, createdAt: { gt: windowStart } } });
  if (attempts <= MAX_FAILED_SIGN_INS) return true;

  // A refused attempt doesn't count, or trying again would extend the lock
  await prisma.signInFailure.deleteMany({ where: { id: attempt.id } });
  return false;
}

export async function clearFailedSignIns(email: string) {
  await prisma.signInFailure.deleteMany({ where: { email } });
}
