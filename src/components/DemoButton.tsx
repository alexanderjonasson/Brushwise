"use client";

import { useActionState } from "react";
import { startDemo } from "@/app/auth-actions";
import { buttonSecondary } from "@/lib/ui";

export function DemoButton({ className = "" }: { className?: string }) {
  const [, formAction, pending] = useActionState(startDemo, null);

  return (
    <form action={formAction} className={className}>
      <button type="submit" disabled={pending} className={`${buttonSecondary} w-full`}>
        {pending ? "Setting up your demo..." : "Try it without an account"}
      </button>
    </form>
  );
}
