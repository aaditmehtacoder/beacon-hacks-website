import { useId } from "react";
import { place, wallHeight, type Placed, type Wall } from "./letters";

const outline = ({ x, y, w, h, r: [a, b, c, d] }: Placed) =>
  `M${x + a} ${y}H${x + w - b}${b ? `a${b} ${b} 0 0 1 ${b} ${b}` : ""}V${y + h - c}${c ? `a${c} ${c} 0 0 1 ${-c} ${c}` : ""}H${x + d}${d ? `a${d} ${d} 0 0 1 ${-d} ${-d}` : ""}V${y + a}${a ? `a${a} ${a} 0 0 1 ${a} ${-a}` : ""}Z`;

/**
 * The same letters lying flat, for headings: they take the text colour and
 * the width they are given. Decoration only, so the words go in the
 * heading as text too.
 */
export function Slab({ rows, width, letter = 100, className = "" }: Partial<Wall> & { rows: string[]; className?: string }) {
  const id = useId();
  const wall: Wall = { rows, letter, width: width ?? rows[0].length * 68 };
  const letters = place(wall);
  return (
    <svg viewBox={`0 0 ${wall.width} ${wallHeight(wall)}`} className={`block w-full ${className}`} aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={wall.width} height={wallHeight(wall)}>
        <path fill="#fff" d={letters.map(outline).join("")} />
        <path
          fill="#000"
          d={letters.flatMap((l) => l.cuts.map((s) => `M${s.map(([a, b]) => `${(l.x + a).toFixed(2)} ${(l.y + b).toFixed(2)}`).join("L")}Z`)).join("")}
        />
      </mask>
      <rect width={wall.width} height={wallHeight(wall)} fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}
