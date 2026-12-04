import type { Metadata } from "next";
import { Suspense } from "react";
import { Archivo } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

// Archivo has a width axis, so headings can be set wide (see globals.css)
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "Brushwise", template: "%s – Brushwise" },
  description: "A painting coach for miniature painters: feedback on your photos, and recipes from the paints you own.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} h-full antialiased`}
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
      </body>
    </html>
  );
}
