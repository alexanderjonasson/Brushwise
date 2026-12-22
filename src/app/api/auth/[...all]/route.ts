import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Only GET: signing in, up and out are server actions. An open POST here would
// let a script make accounts past the limit in auth-actions.ts.
export const { GET } = toNextJsHandler(auth);
