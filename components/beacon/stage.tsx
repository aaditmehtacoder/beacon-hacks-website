"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { createBeacon, type Beacon, type SceneOptions } from "./scene";

/** Built one at a time, in the quiet after the page has loaded. */
let line: Promise<unknown> = Promise.resolve();
const quiet = () =>
  new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 1500 }) : setTimeout(done, 200)));

/**
 * One of the walls further down the page. It fills its box, the lamp
 * follows the pointer, and `children` stands in where there is no WebGL.
 */
export function Stage({
  build,
  narrow = "(max-aspect-ratio: 9/10)",
  at,
  children,
}: {
  build: (narrow: boolean) => Omit<SceneOptions, "still" | "onReady">;
  narrow?: string;
  /** Which wall is up, and the hour the lamp stands at. */
  at?: { index: number; hour: number };
  children?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<Beacon | null>(null);
  const [slim, setSlim] = useState<boolean | null>(null);
  const [scene, setScene] = useState<"loading" | "live" | "none">("loading");
  const make = useEffectEvent((still: boolean) => {
    light.current = createBeacon(canvas.current!, { ...build(slim!), still, onReady: () => setScene("live") });
    if (at) light.current?.show(at.index, at.hour);
    if (!light.current) setScene("none");
  });

  useEffect(() => {
    const query = window.matchMedia(narrow);
    const read = () => setSlim(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, [narrow]);

  useEffect(() => {
    if (slim === null) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    line = line.then(quiet).then(() => {
      if (!gone) make(still);
    });
    let idle = 0;
    const onMove = (e: PointerEvent) => {
      const box = canvas.current?.getBoundingClientRect();
      if (still || !light.current || !box || box.bottom < 0 || box.top > window.innerHeight) return;
      light.current.aim({ x: e.clientX - box.left, y: e.clientY - box.top });
      window.clearTimeout(idle);
      idle = window.setTimeout(() => light.current?.aim(null), 4000);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      gone = true;
      window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      light.current?.dispose();
      light.current = null;
    };
  }, [slim]);

  useEffect(() => {
    if (at) light.current?.show(at.index, at.hour);
  }, [at]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {scene === "none" ? children : null}
      <canvas
        key={String(slim)}
        ref={canvas}
        aria-hidden="true"
        className={`absolute inset-0 size-full transition-opacity duration-500 ${scene === "live" ? "" : "opacity-0"}`}
      />
    </div>
  );
}
