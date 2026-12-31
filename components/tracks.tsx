"use client";

import { Slab } from "./beacon/slab";
import { Stage } from "./beacon/stage";
import { TRACKS } from "./beacon/walls";

/**
 * The tracks stay sealed until the opening ceremony, so nobody builds ahead.
 * Their names and briefs are deliberately not in this repo, which is public:
 * add them here at the ceremony, not before.
 */
export function Tracks() {
  return (
    <section
      id="tracks"
      aria-labelledby="tracks-title"
      className="relative flex h-svh min-h-[36rem] scroll-mt-[calc(-1*(var(--header-h)+1.5rem))] flex-col justify-end bg-black text-white"
    >
      <Stage build={TRACKS}>
        <div className="absolute inset-x-[20%] top-1/4 text-lamp">
          <Slab rows={["123"]} width={389} letter={150} />
        </div>
      </Stage>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-black via-black/55 to-transparent" />
      <div className="wrap relative pb-10 sm:pb-14">
        <h2 id="tracks-title" className="heading">
          Three tracks
        </h2>
        <p className="mt-3 max-w-[34rem] text-[1.375rem] leading-[1.25] font-medium sm:text-[1.75rem]">
          They stay closed until the opening ceremony, so nobody starts early. You pick one when hacking begins.
        </p>
      </div>
    </section>
  );
}
