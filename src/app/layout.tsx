import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Archivo, Bricolage_Grotesque } from "next/font/google";
import { Header } from "@/components/Header";
import { focusRing } from "@/lib/ui";
import "./globals.css";

// Archivo has a width axis, so headings can be set wide (see globals.css)
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Body text has a little ink-trap character, like a hobby magazine
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// The site's own address: BETTER_AUTH_URL, or the production domain on Vercel
const siteUrl =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ?
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3002");

export const metadata: Metadata = {
  // Absolute links for the share image. Without this, Next guesses the
  // address and the build and the server can disagree.
  metadataBase: new URL(siteUrl),
  title: { default: "Brushwise – a painting coach for miniature painters", template: "%s – Brushwise" },
  description: "A painting coach for miniature painters: feedback on your photos, and recipes from the paints you own.",
  // Large preview when shared; the image itself is app/opengraph-image.tsx
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Lets keyboard users jump past the header straight to the content */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
          Skip to content
        </a>
        {/* The header reads the session cookie, so it renders on each request.
            Suspense lets the rest of the page be prerendered around it. */}
        <Suspense fallback={<div className="h-[73px] border-b border-line" />}>
          <Header />
        </Suspense>
        <div id="main" className="flex flex-1 flex-col">
          {children}
        </div>
        <footer className="border-t border-line px-4 py-6 text-center text-sm">
          <Link href="/privacy" className={`rounded-sm text-muted underline underline-offset-4 hover:text-ink ${focusRing}`}>
            Your photos and data
          </Link>
        </footer>
      </body>
    </html>
  );
}
