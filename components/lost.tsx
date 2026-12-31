"use client";

import { Slab } from "./beacon/slab";
import { Stage } from "./beacon/stage";
import { LOST } from "./beacon/walls";

/** The wall behind the page that is not there. */
export function Lost() {
  return (
    <Stage build={LOST}>
      <div className="absolute inset-x-[18%] top-[18%] text-lamp">
        <Slab rows={["404"]} width={389} letter={170} />
      </div>
    </Stage>
  );
}
