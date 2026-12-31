"use client";

import { EVENT } from "@/lib/event";
import { ApplyButton } from "./apply/apply-button";
import { Slab } from "./beacon/slab";
import { Stage } from "./beacon/stage";
import { DATE } from "./beacon/walls";

/* "Sat, Jan 30, 2027": the month over the day. */
const ROWS = EVENT.date.short.split(", ")[1].toUpperCase().split(" ");
const build = (tall: boolean) => DATE(tall, ROWS);

/** The way out: the date, standing where the name stood. */
export function Closing() {
  return (
    <section aria-labelledby="closing-title" className="relative flex h-svh min-h-[36rem] flex-col justify-end bg-black text-white [&_:focus-visible]:outline-lamp">
      <Stage build={build}>
        <div className="absolute inset-x-[22%] top-[14%] text-lamp">
          <Slab rows={ROWS} width={389} />
        </div>
      </Stage>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-black via-black/55 to-transparent" />
      <h2 id="closing-title" className="sr-only">
        {EVENT.date.label}
      </h2>
      <div className="wrap relative flex flex-col gap-6 pb-7 sm:pb-10 md:flex-row md:items-end md:justify-between">
        <p className="max-w-[31rem] text-[1.375rem] leading-[1.25] font-medium sm:text-[1.75rem]">Registration is open on Luma. It takes a minute.</p>
        <ApplyButton size="lg" className="w-fit">
          Apply
        </ApplyButton>
      </div>
    </section>
  );
}
