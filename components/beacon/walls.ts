/** The walls on the page: what each one says and how it is framed. */
import { GAP, type Wall } from "./letters";
import type { SceneOptions } from "./scene";

type Framed = Omit<SceneOptions, "still" | "onReady">;

const FULL = 64 * 6 + GAP * 5;

/* Phones get the same letters pulled tall. */
const standing = (tall: boolean, rows: string[], width = FULL): Framed => ({
  walls: [{ rows, width, letter: tall ? 225 : 100 }],
  metres: tall ? 0.031 : 0.05,
  power: tall ? 58 : 60,
  lens: () => (tall ? { zoom: 1.5, across: 0.93, up: 0.54, eye: 1.9, line: -0.3 } : { zoom: 1.75, across: 0.87, up: 0.62, eye: 2.1, line: -0.42 }),
});

/** The name, with the way through it: the cut in the O. */
export const NAME = (tall: boolean): Framed => {
  const wall = standing(tall, ["BEACON", "HACKS"]);
  return { ...wall, door: { x: 4 * (64 + GAP) + 32, y: wall.walls[0].letter / 2 } };
};

/** The date, at the end of the page. */
export const DATE = (tall: boolean, rows: string[]): Framed => {
  const wall = standing(tall, rows, tall ? FULL : 420);
  return { ...wall, sharp: 1.1, lens: (aspect) => ({ ...wall.lens(aspect), ...(tall ? {} : { up: 0.55 }) }) };
};

/** A page that is not there. */
export const LOST = (tall: boolean): Framed => ({
  walls: [{ rows: ["404"], width: FULL, letter: tall ? 260 : 170 }],
  metres: tall ? 0.031 : 0.05,
  lens: () => (tall ? { zoom: 1.5, across: 0.9, up: 0.5, eye: 1.9, line: -0.25 } : { zoom: 1.75, across: 0.7, up: 0.5, eye: 2.1, line: -0.3 }),
});

/** The hour, one wall for each thing on the schedule. */
export const HOURS = (narrow: boolean, times: string[]): Framed => ({
  walls: times.map((time): Wall => ({ rows: [time], width: FULL, letter: 150 })),
  metres: 0.05,
  lens: () => (narrow ? { zoom: 1.6, across: 0.86, up: 0.62, eye: 1.7, line: -0.62 } : { zoom: 1.75, across: 0.62, up: 0.42, eye: 2, line: -0.12 }),
});

/** The tracks: three closed slabs, each with its number cut through it. */
export const TRACKS = (tall: boolean): Framed => ({
  walls: [{ rows: ["123"], width: FULL, letter: tall ? 300 : 190, sealed: true }],
  /* Light pours through the numbers, which costs more than thin cuts. */
  sharp: 1,
  metres: tall ? 0.031 : 0.05,
  lens: () => (tall ? { zoom: 1.5, across: 0.9, up: 0.52, eye: 1.9, line: -0.3 } : { zoom: 1.75, across: 0.74, up: 0.62, eye: 2.1, line: -0.42 }),
});

