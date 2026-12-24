"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { randomBytes, randomUUID } from "node:crypto";
import { auth } from "@/lib/auth";
import { demoData, demoEmail } from "@/lib/demo";
import { ACCOUNTS_PER_IP_PER_HOUR, clientIp } from "@/lib/limits";
import { prisma } from "@/lib/prisma";
import { clearFailedSignIns, reserveSignInAttempt } from "@/lib/sign-in-limit";

// Typed values go back on error so the form can show them again (never the password)
export type AuthFormState = { error: string; name?: string; email?: string } | null;

const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100, "The name is too long"),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "The password needs at least 8 characters")
    .max(128, "The password is too long"),
});

const signInSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

const TOO_MANY_ACCOUNTS = "Too many new accounts from your network. Try again in an hour.";

// Server Actions call auth.api directly, which skips Better Auth's rate
// limiter, so new accounts from one address are counted here.
// The attempt is saved before counting: the other way around, requests sent at
// the same moment could all pass the last place.
async function allowNewAccount(): Promise<boolean> {
  const ip = clientIp(await headers());
  if (!ip) return true; // No address outside Vercel, e.g. local development

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  await prisma.accountCreation.deleteMany({ where: { createdAt: { lt: hourAgo } } });
  const attempt = await prisma.accountCreation.create({ data: { ip } });
  if ((await prisma.accountCreation.count({ where: { ip } })) <= ACCOUNTS_PER_IP_PER_HOUR) return true;

  // A refused attempt doesn't count, or trying again would extend the wait
  await prisma.accountCreation.deleteMany({ where: { id: attempt.id } });
  return false;
}

export async function signUp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, name: raw.name, email: raw.email };
  }
  if (!(await allowNewAccount())) {
    return { error: TOO_MANY_ACCOUNTS, name: raw.name, email: raw.email };
  }

  try {
    await auth.api.signUpEmail({ body: parsed.data, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) {
      return { error: error.message, name: raw.name, email: raw.email };
    }
    throw error;
  }

  redirect("/collection");
}

export async function signIn(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email: raw.email };
  }

  if (!(await reserveSignInAttempt(parsed.data.email))) {
    return { error: "Too many failed sign-ins. Try again in 15 minutes.", email: raw.email };
  }

  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) {
      // Same message for unknown email and wrong password, so the form
      // doesn't reveal which emails have an account.
      return { error: "Wrong email or password", email: raw.email };
    }
    throw error;
  }

  await clearFailedSignIns(parsed.data.email);
  redirect("/collection");
}

// Creates a fresh demo account with some example data and signs the visitor
// in. The password is random and never shown: the account only lives as long
// as the session cookie, and is deleted after a day anyway.
export async function startDemo(): Promise<AuthFormState> {
  if (!(await allowNewAccount())) return { error: TOO_MANY_ACCOUNTS };

  const { user } = await auth.api.signUpEmail({
    body: {
      name: "Demo painter",
      email: demoEmail(randomUUID()),
      password: randomBytes(24).toString("base64url"),
    },
    headers: await headers(),
  });

  await prisma.$transaction(async (tx) => {
    await tx.userPaint.createMany({
      data: demoData.paintIds.map((paintId) => ({ paintId, userId: user.id })),
    });
    await tx.backlogItem.createMany({
      data: demoData.backlog.map((item) => ({ ...item, userId: user.id })),
    });
    for (const { hasRecipe, photo, ...miniature } of demoData.miniatures) {
      const created = await tx.miniature.create({ data: { ...miniature, userId: user.id } });

      if (photo) {
        const { feedback, ...file } = photo;
        await tx.photo.create({
          data: {
            ...file,
            miniatureId: created.id,
            feedback: {
              create: {
                ...feedback,
                areas: [...feedback.areas],
                nextSteps: [...feedback.nextSteps],
                userId: user.id,
              },
            },
          },
        });
      }
      if (!hasRecipe) continue;

      const { steps, mixes, ...recipe } = demoData.recipe;
      await tx.recipe.create({
        data: {
          ...recipe,
          steps: [...steps],
          mixes: [...mixes],
          model: "example",
          userId: user.id,
          miniatureId: created.id,
        },
      });
    }
  });

  redirect("/collection");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
