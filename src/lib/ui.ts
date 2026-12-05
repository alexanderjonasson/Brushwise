import type { CSSProperties } from "react";

// Shared Tailwind classes. Colours are the tokens in globals.css, so every
// class works in light and dark mode.

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

const buttonBase = `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[color,background-color,border-color,scale] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

// Colour and size are kept apart so two classes never set the same property
// on one element, where the CSS order would decide which one wins.
const buttonColors = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:border-ink",
  quiet: "text-muted hover:bg-surface-2 hover:text-ink",
  danger: "border border-line-strong bg-surface text-danger hover:border-danger",
};

const buttonSizes = {
  xs: "px-2.5 py-1 text-xs",
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-3 text-base",
};

export function button(color: keyof typeof buttonColors, size: keyof typeof buttonSizes = "md") {
  return `${buttonBase} ${buttonColors[color]} ${buttonSizes[size]}`;
}

export const buttonPrimary = button("primary");

export const buttonSecondary = button("secondary");

export const link = `rounded-sm font-medium text-accent-ink underline decoration-accent-ink/30 underline-offset-4 hover:decoration-accent-ink ${focusRing}`;

// Fields are dark wells, set into the panel they sit on
export const input = `w-full rounded-md border border-line-strong bg-bg px-3 py-2 text-sm text-ink placeholder:text-muted ${focusRing}`;

export const label = "mb-1 block text-sm font-medium";

// A panel one step lighter than the page. No border or shadow: the tone is enough.
export const card = "rounded-xl bg-surface p-6";

export const mutedText = "text-muted";

export const errorText = "text-sm text-danger";

export const successText = "text-sm text-success";

// The position in a list, read by the animations in globals.css to stagger them
export const stagger = (i: number): CSSProperties & Record<"--i", number> => ({ "--i": i });
