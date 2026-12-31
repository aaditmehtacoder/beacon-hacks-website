"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createBeacon, type Beacon } from "./scene";
import { NAME } from "./walls";

/** Screens of scrolling it takes to go through the wall. */
const TRAVEL = 1.5;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The opening screen. The name is a wall of slabs with a lamp behind it;
 * the lamp follows the pointer, and scrolling goes through the O into the
 * light, which becomes the yellow of the section after it.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  /** Phones get taller letters, so turning one round builds a new wall. */
  const [tall, setTall] = useState<boolean | null>(null);
  const [scene, setScene] = useState<"loading" | "live" | "none">("loading");

  useEffect(() => {
    const upright = window.matchMedia("(max-aspect-ratio: 9/10)");
    const read = () => setTall(upright.matches);
    read();
    upright.addEventListener("change", read);
    return () => upright.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    if (tall === null) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light: Beacon | null = createBeacon(canvas.current!, { ...NAME(tall), still, onReady: () => setScene("live") });
    let raf = light ? 0 : requestAnimationFrame(() => setScene("none"));
    let shown = -1;

    const step = () => {
      raf = 0;
      const goal = clamp(-root.current!.getBoundingClientRect().top / window.innerHeight / (TRAVEL - 0.1));
      shown = still || shown < 0 || Math.abs(goal - shown) < 0.0008 ? goal : shown + (goal - shown) * 0.14;
      /* With reduced motion the wall stays put and only the light comes up. */
      light?.setDepth(still ? 0 : shown);
      const gone = clamp(shown / 0.22);
      words.current!.style.opacity = String(1 - gone);
      words.current!.style.visibility = gone === 1 ? "hidden" : "visible";
      shade.current!.style.opacity = String(1 - clamp((shown - 0.4) / 0.3));
      if (shown !== goal) raf = requestAnimationFrame(step);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    queue();

    /* The lamp follows a mouse, or a finger while it is down. Left alone
       for a few seconds it wanders on its own. */
    let idle = 0;
    const onMove = (e: PointerEvent) => {
      if (still || !light) return;
      const box = canvas.current!.getBoundingClientRect();
      light.aim({ x: e.clientX - box.left, y: e.clientY - box.top });
      window.clearTimeout(idle);
      idle = window.setTimeout(() => light.aim(null), 4000);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      light?.dispose();
    };
  }, [tall]);

  return (
    <div ref={root} data-scene={TRAVEL - 0.05} className="relative bg-black text-white" style={{ height: `${(1 + TRAVEL) * 100}svh` }}>
      <div className="sticky top-0 h-svh min-h-[32rem] overflow-hidden bg-black">
        {scene === "none" ? (
          <picture>
            <source media="(max-aspect-ratio: 9/10)" srcSet="/beacon/wall-tall.jpg" />
            <img src="/beacon/wall.jpg" alt="" className="absolute inset-0 size-full object-cover" />
          </picture>
        ) : null}
        <canvas
          key={String(tall)}
          ref={canvas}
          aria-hidden="true"
          className={`absolute inset-0 size-full ${scene === "live" ? "" : "invisible"}`}
        />
        <div ref={shade} aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-black/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-black via-black/55 to-transparent" />
        </div>
        <div ref={words} className="wrap absolute inset-x-0 bottom-0 pb-7 sm:pb-10">
          {children}
        </div>
      </div>
    </div>
  );
}
