"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SCHEDULE } from "@/lib/content";
import { EVENT } from "@/lib/event";
import { Slab } from "./beacon/slab";
import { Stage } from "./beacon/stage";
import { HOURS } from "./beacon/walls";

const DAY = EVENT.date.label.replace(/, \d{4}$/, "");
const SLOTS = SCHEDULE.flatMap((phase) => phase.slots);
const clock = (time: string) => time.split(" ")[0];
const hours = (time: string) => {
  const [h, m] = clock(time).split(":").map(Number);
  return (h % 12) + (time.endsWith("PM") ? 12 : 0) + m / 60;
};
const FIRST = hours(SLOTS[0].time);
const LAST = hours(SLOTS[SLOTS.length - 1].time);
const build = (narrow: boolean) => HOURS(narrow, SLOTS.map((s) => clock(s.time)));
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The day, one hour at a time. The time stands where the name stood, and
 * the lamp crosses behind it from the morning to the night. On a wide
 * screen the section holds still while the day goes by; on a phone the
 * hour stays at the top and the list runs under it.
 */
export function Schedule() {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const slot = SLOTS[now];
  const at = useMemo(() => ({ index: now, hour: (hours(SLOTS[now].time) - FIRST) / (LAST - FIRST) }), [now]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      if (window.matchMedia("(min-width: 1024px)").matches) {
        const box = root.current!.getBoundingClientRect();
        const through = clamp(-box.top / Math.max(box.height - vh, 1));
        setNow(Math.min(SLOTS.length - 1, Math.floor(through * SLOTS.length)));
        return;
      }
      /* The line that picks the hour slides down as the list runs out, so
         the last few get their turn. */
      const box = list.current!.getBoundingClientRect();
      const edge = stage.current!.getBoundingClientRect().bottom;
      const through = clamp((edge - box.top) / Math.max(box.height - (vh - edge), 1));
      const mark = edge + 24 + through * (vh - edge - 48);
      const rows = [...list.current!.children].map((row) => row.getBoundingClientRect().top);
      setNow(Math.max(0, rows.findLastIndex((top) => top <= mark)));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const go = (i: number) => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      const box = root.current!.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + box.top + ((i + 0.5) / SLOTS.length) * (box.height - window.innerHeight) });
    } else {
      const row = list.current!.children[i].getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + row.top - stage.current!.offsetHeight - 24 });
    }
  };

  return (
    <section
      id="schedule"
      ref={root}
      aria-labelledby="schedule-title"
      className="relative scroll-mt-[calc(-1*(var(--header-h)+1.5rem))] bg-black text-white lg:h-[380svh] [&_:focus-visible]:outline-lamp"
    >
      <div className="lg:sticky lg:top-0 lg:h-svh lg:min-h-[40rem] lg:overflow-hidden">
        <div ref={stage} className="sticky top-0 z-10 h-[52svh] min-h-80 lg:absolute lg:inset-0 lg:h-auto">
          <Stage build={build} narrow="(max-width: 1023px)" at={at}>
            <div className="absolute inset-x-[16%] top-1/4 text-lamp">
              <Slab rows={[clock(slot.time)]} width={389} letter={150} />
            </div>
          </Stage>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-black/80 to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black to-transparent lg:h-[46%] lg:via-black/80" />
          <div className="wrap absolute inset-x-0 top-(--header-h) flex flex-wrap justify-between gap-x-10 pt-2 text-lg font-medium lg:pt-4 lg:text-xl">
            <h2 id="schedule-title" className="font-medium tracking-normal">
              {DAY}
            </h2>
            {EVENT.venue.map ? (
              <a href={EVENT.venue.map} target="_blank" rel="noopener noreferrer" className="underline decoration-1 underline-offset-4 hover:text-lamp">
                {EVENT.venue.place}
                <span className="max-sm:sr-only">, {EVENT.venue.address?.split(",")[0]}</span>
                <span className="sr-only"> (map, opens in a new tab)</span>
              </a>
            ) : (
              <p>{EVENT.venue.label}</p>
            )}
          </div>
        </div>

        <div className="wrap relative z-0 pb-16 lg:absolute lg:inset-x-0 lg:bottom-0 lg:z-20 lg:pb-9">
          <div aria-hidden="true" className="mb-9 hidden grid-cols-9 items-end gap-x-3 lg:grid">
            <p className="col-span-6 text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.95] font-semibold tracking-[-0.02em]">{slot.title}</p>
            <p className="col-span-3 text-xl leading-snug font-medium">{slot.note}</p>
          </div>
          <ol ref={list} className="lg:grid lg:grid-cols-9 lg:gap-x-3">
            {SLOTS.map((s, i) => (
              <li key={s.time}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === now ? "true" : undefined}
                  className={`flex w-full cursor-pointer flex-col items-start border-t-2 py-5 text-left transition-colors duration-200 lg:h-full lg:pt-3 lg:pb-0 ${
                    i === now ? "border-lamp text-lamp" : "border-white/30 text-white/75 hover:border-white hover:text-white"
                  }`}
                >
                  <span className="block text-[2rem] leading-none font-semibold tracking-[-0.02em] tabular-nums lg:text-lg lg:leading-tight lg:tracking-normal">
                    {s.time}
                  </span>
                  <span className="mt-1.5 block text-2xl leading-tight font-semibold lg:mt-0.5 lg:text-lg lg:font-medium">{s.title}</span>
                  <span className={`mt-1.5 block text-lg leading-snug lg:sr-only ${i === now ? "text-white" : ""}`}>{s.note}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-lg text-white/75">This is a draft, so times may move a little.</p>
        </div>
      </div>
    </section>
  );
}
