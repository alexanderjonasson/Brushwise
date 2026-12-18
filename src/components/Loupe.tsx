"use client";

import type { PointerEvent, ReactNode } from "react";

// How much closer the loupe looks than the photo on the page
const ZOOM = 1.8;

// A painter's loupe over a photo: with a mouse, a round lens follows the
// pointer and shows that part of the model closer up. Touch and keyboard
// users see the photo as it is. The lens never takes the pointer, so the
// pins under it still respond.
export function Loupe({ src, className = "", children }: { src: string; className?: string; children: ReactNode }) {
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const style = event.currentTarget.style;
    style.setProperty("--lx", `${event.clientX - box.left}px`);
    style.setProperty("--ly", `${event.clientY - box.top}px`);
    style.setProperty("--lw", `${box.width}px`);
    style.setProperty("--lh", `${box.height}px`);
    style.setProperty("--lz", String(ZOOM));
  }

  return (
    <div onPointerMove={follow} className={`loupe-host ${className}`}>
      {children}
      <span aria-hidden="true" className="loupe" style={{ backgroundImage: `url(${src})` }} />
    </div>
  );
}
