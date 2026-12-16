"use client";

import type { ComponentProps } from "react";

// A submit button that asks before something is deleted for good. The
// browser's own dialog works with the keyboard and screen readers.
export function ConfirmButton({ question, ...props }: ComponentProps<"button"> & { question: string }) {
  return (
    <button
      type="submit"
      {...props}
      onClick={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    />
  );
}
