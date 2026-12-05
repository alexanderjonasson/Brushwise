import Link from "next/link";
import { buttonPrimary, mutedText } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-24">
      <h1 className="text-3xl font-bold">Nothing on the desk here</h1>
      <p className={`mt-3 ${mutedText}`}>
        This page doesn&apos;t exist, or the miniature or recipe it showed has been deleted.
      </p>
      <Link href="/collection" className={`mt-8 ${buttonPrimary}`}>
        Back to the collection
      </Link>
    </main>
  );
}
