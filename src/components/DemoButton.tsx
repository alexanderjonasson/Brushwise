"use client";

import { useActionState } from "react";
import { startDemo } from "@/app/auth-actions";
import { button, errorText } from "@/lib/ui";

// On the start page it's the main action; on the sign-in page a secondary one
export function DemoButton({ className = "", primary = false }: { className?: string; primary?: boolean }) {
  const [state, formAction, pending] = useActionState(startDemo, null);

  return (
    <form action={formAction} className={className}>
      <button
        type="submit"
        disabled={pending}
        className={`${primary ? button("primary", "lg") : button("secondary")} w-full`}>
        {pending ? "Setting up your demo..." : "Try it without an account"}
      </button>
      {state?.error && (
        <p role="alert" className={`${errorText} mt-2`}>
          {state.error}
        </p>
      )}
    </form>
  );
}
