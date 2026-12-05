"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { focusRing } from "@/lib/ui";

const appLinks = [
  { href: "/collection", label: "Collection" },
  { href: "/backlog", label: "Pile of shame" },
  { href: "/paints", label: "Paints" },
  { href: "/recipes", label: "Recipes" },
];

// The page you are on gets an orange rule under its link, which slides in
export function NavLinks() {
  const pathname = usePathname();

  return appLinks.map((item) => {
    const current = pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={`relative rounded-sm px-2 py-1 text-sm font-medium whitespace-nowrap after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300 ${
          current ? "text-ink after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink"
        } ${focusRing}`}>
        {item.label}
      </Link>
    );
  });
}
