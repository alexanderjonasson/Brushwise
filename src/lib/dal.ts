// Every check of who is signed in goes through here, on the server.
import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// cache() makes sure the session is only looked up once per request,
// even if the header and the page both ask for it.
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}

export async function redirectIfSignedIn() {
  const session = await getSession();

  if (session) {
    redirect("/collection");
  }
}
