import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { EVENT } from "@/lib/event";

const WHERE = EVENT.venue.name ? `Hosted by ${EVENT.venue.name} in ${EVENT.venue.label}.` : `In ${EVENT.venue.label}.`;
export const alt = `Beacon Hacks: ${EVENT.tagline} ${WHERE} ${EVENT.date.confirmed ? "" : "Target date "}${EVENT.date.label}. Applications are open.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Read once at module scope: neither depends on the request. */
const dir = join(process.cwd(), "assets/og");
const text = await readFile(join(dir, "BarlowSemiCondensed-Medium.ttf"));
const wall = `data:image/jpeg;base64,${(await readFile(join(dir, "wall.jpg"))).toString("base64")}`;

/** The share card: the wall from the hero, and the facts under it. */
export default async function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#000", fontFamily: "Barlow", color: "#fff" }}>
      <img src={wall} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, display: "flex", backgroundImage: "linear-gradient(to top, #000 30%, transparent)" }} />
      <div style={{ position: "absolute", left: 56, right: 56, bottom: 38, display: "flex", justifyContent: "space-between", fontSize: 38, lineHeight: 1.15 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div>A free one-day hackathon</div>
          <div>for Bay Area high schoolers</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <div>{EVENT.date.label.replace(/, \d{4}$/, "") + (EVENT.date.confirmed ? "" : " (target)")}</div>
          <div>{EVENT.venue.place ? `${EVENT.venue.place}, ${EVENT.venue.city}` : EVENT.venue.label}</div>
        </div>
      </div>
    </div>,
    { ...size, fonts: [{ name: "Barlow", data: text, weight: 500, style: "normal" }] },
  );
}
