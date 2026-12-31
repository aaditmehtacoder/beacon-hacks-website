"use client";

import { useRef, type ReactNode } from "react";

/** Hands the pointer's place to CSS (--x and --y, in pixels from the
    corner of the first list inside), for the light over the judges. */
export function Lit({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={root}
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        for (const tile of root.current!.querySelectorAll<HTMLElement>("[data-lit]")) {
          const box = tile.getBoundingClientRect();
          tile.style.setProperty("--x", `${e.clientX - box.left}px`);
          tile.style.setProperty("--y", `${e.clientY - box.top}px`);
        }
      }}
      onPointerLeave={() => {
        for (const tile of root.current!.querySelectorAll<HTMLElement>("[data-lit]")) tile.style.removeProperty("--x");
      }}
    >
      {children}
    </div>
  );
}
