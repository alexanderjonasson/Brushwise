"use client";

import Link from "next/link";
import { buttonPrimary, buttonSecondary, mutedText } from "@/lib/ui";

// Shown when a page throws, for example when the database can't be reached
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-24">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className={`mt-3 ${mutedText}`}>
        The page couldn&apos;t be loaded. Your miniatures and photos are safe. Try again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={buttonPrimary}>
          Try again
        </button>
        <Link href="/" className={buttonSecondary}>
          Go to the start page
        </Link>
      </div>
    </main>
  );
}
