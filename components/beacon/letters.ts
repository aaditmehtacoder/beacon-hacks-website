/**
 * The alphabet of the site: each letter is a solid slab with thin cuts in
 * it, so a light behind it gets out only through the cuts and the joints.
 * Drawn here rather than set in a font. The 3D scenes and the flat
 * headings (slab.tsx) are built from the same shapes.
 */
type Shape = number[][];
type Glyph = {
  /** Corner radii: top left, top right, bottom right, bottom left. */
  r?: number[];
  /** Width against a full letter. */
  wide?: number;
  /** What is cut away, for a letter `w` by `h` with cuts `s` thick. */
  cut: (w: number, h: number, s: number) => Shape[];
};

export const GAP = 4.5;
const SLIT = 7.5;
/** Empty margin round a wall in the textures, so the edges can blur. */
export const PAD = 20;
const ROUND = 28;

const box = (x: number, y: number, w: number, h: number): Shape => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ALL = [ROUND, ROUND, ROUND, ROUND];

const LETTERS: Record<string, Glyph> = {
  A: { r: [ROUND, ROUND, 0, 0], cut: (w, h, s) => [box(w / 2 - s / 2, h * 0.27, s, h * 0.25), box(w / 2 - s / 2, h * 0.72, s, h)] },
  B: {
    r: [0, 26, 26, 0],
    cut: (w, h, s) => [
      box(w * 0.34, h * 0.27 - s / 2, w * 0.32, s),
      box(w * 0.34, h * 0.73 - s / 2, w * 0.32, s),
      [[w + 1, h * 0.42], [w + 1, h * 0.58], [w * 0.84, h * 0.5]],
    ],
  },
  C: { r: ALL, cut: (w, h, s) => [box(w * 0.42, h * 0.5 - s / 2, w, s)] },
  D: { r: [0, ROUND, ROUND, 0], cut: (w, h, s) => [box(w / 2 - s / 2, h * 0.27, s, h * 0.46)] },
  E: { cut: (w, h, s) => [box(w * 0.4, h * 0.33 - s / 2, w, s), box(w * 0.4, h * 0.67 - s / 2, w, s)] },
  G: { r: ALL, cut: (w, h, s) => [box(w * 0.4, h * 0.36 - s / 2, w, s), box(w * 0.4, h * 0.36 - s / 2, s, h * 0.3), box(w * 0.4, h * 0.66 - s / 2, w * 0.28, s)] },
  H: { cut: (w, h, s) => [box(w / 2 - s / 2, -1, s, h * 0.4), box(w / 2 - s / 2, h * 0.61, s, h)] },
  I: { wide: 0.46, cut: () => [] },
  J: { r: [0, 0, ROUND, ROUND], cut: (w, h, s) => [box(-1, -1, w * 0.46, h * 0.54), box(w * 0.46 - s, h * 0.5, s, h * 0.23)] },
  K: {
    cut: (w, h, s) => [
      [[w * 0.38, -1], [w * 0.38 + s * 1.5, -1], [w * 0.38, h * 0.43]],
      [[w * 0.38, h + 1], [w * 0.38 + s * 1.5, h + 1], [w * 0.38, h * 0.57]],
      [[w + 1, h * 0.32], [w + 1, h * 0.68], [w * 0.7, h * 0.5]],
    ],
  },
  N: {
    cut: (w, h, s) => [
      [[w * 0.33, h * 0.3], [w * 0.33 + s, h * 0.46], [w * 0.33 + s, h + 1], [w * 0.33, h + 1]],
      [[w * 0.67, h * 0.7], [w * 0.67 - s, h * 0.54], [w * 0.67 - s, -1], [w * 0.67, -1]],
    ],
  },
  O: { r: ALL, cut: (w, h, s) => [box(w / 2 - s / 2, h * 0.27, s, h * 0.46)] },
  P: { r: [0, ROUND, 0, 0], cut: (w, h, s) => [box(w * 0.36, h * 0.31 - s / 2, w * 0.3, s), box(w * 0.5, h * 0.64, w, h)] },
  Q: { r: [ROUND, ROUND, 0, ROUND], cut: (w, h, s) => [box(w / 2 - s / 2, h * 0.25, s, h * 0.38), [[w * 0.56, h * 0.72], [w * 0.56 + s, h * 0.72], [w * 0.8, h + 1], [w * 0.8 - s, h + 1]]] },
  R: {
    r: [0, ROUND, 0, 0],
    cut: (w, h, s) => [
      box(w * 0.36, h * 0.31 - s / 2, w * 0.3, s),
      box(w / 2 - s / 2, h * 0.66, s, h),
      [[w + 1, h * 0.5], [w + 1, h * 0.66], [w * 0.84, h * 0.58]],
    ],
  },
  S: { r: ALL, cut: (w, h, s) => [box(w * 0.36, h * 0.335 - s / 2, w, s), box(-1, h * 0.665 - s / 2, w * 0.64 + 1, s)] },
  T: { cut: (w, h) => [box(-1, h * 0.36, w * 0.24 + 1, h), box(w * 0.76, h * 0.36, w, h)] },
  U: { r: [0, 0, ROUND, ROUND], cut: (w, h, s) => [box(w / 2 - s / 2, -1, s, h * 0.72)] },
  Y: { cut: (w, h, s) => [box(w / 2 - s / 2, -1, s, h * 0.42), box(-1, h * 0.64, w * 0.24 + 1, h), box(w * 0.76, h * 0.64, w, h)] },
  Z: {
    cut: (w, h, s) => [
      [[-1, h * 0.31], [w * 0.62, h * 0.31], [w * 0.62, h * 0.31 + s * 0.4], [-1, h * 0.66]],
      [[w + 1, h * 0.69], [w * 0.38, h * 0.69], [w * 0.38, h * 0.69 - s * 0.4], [w + 1, h * 0.34]],
    ],
  },
  "0": { r: ALL, cut: (w, h, s) => [box(w / 2 - s / 2, h * 0.27, s, h * 0.46)] },
  "1": { wide: 0.68, cut: (w, h) => [box(-1, h * 0.32, w * 0.36 + 1, h), [[-1, -1], [w * 0.36, -1], [-1, h * 0.14]]] },
  "2": { r: [ROUND, ROUND, 0, 0], cut: (w, h, s) => [box(-1, h * 0.335 - s / 2, w * 0.64 + 1, s), box(w * 0.36, h * 0.665 - s / 2, w, s)] },
  "3": {
    r: [ROUND, ROUND, ROUND, ROUND],
    cut: (w, h, s) => [
      box(-1, h * 0.31 - s / 2, w * 0.64 + 1, Math.max(s, h * 0.06)),
      box(-1, h * 0.69 + s / 2 - Math.max(s, h * 0.06), w * 0.64 + 1, Math.max(s, h * 0.06)),
      box(-1, h * 0.31, w * 0.36 + 1, h * 0.38),
      [[w + 1, h * 0.43], [w + 1, h * 0.57], [w * 0.86, h * 0.5]],
    ],
  },
  "4": { cut: (w, h, s) => [box(w * 0.46 - s / 2, -1, s, h * 0.42), box(-1, h * 0.7, w * 0.5 + 1, h)] },
  "5": { r: [0, 0, ROUND, ROUND], cut: (w, h, s) => [box(w * 0.36, h * 0.31 - s / 2, w, s), box(-1, h * 0.665 - s / 2, w * 0.64 + 1, s)] },
  "6": { r: ALL, cut: (w, h, s) => [box(w * 0.36, h * 0.31 - s / 2, w, s), box(w * 0.34, h * 0.69 - s / 2, w * 0.32, s)] },
  "8": {
    r: ALL,
    cut: (w, h, s) => [
      box(w * 0.34, h * 0.28 - s / 2, w * 0.32, s),
      box(w * 0.34, h * 0.72 - s / 2, w * 0.32, s),
      [[w + 1, h * 0.43], [w + 1, h * 0.57], [w * 0.86, h * 0.5]],
      [[-1, h * 0.43], [-1, h * 0.57], [w * 0.14, h * 0.5]],
    ],
  },
  "9": { r: ALL, cut: (w, h, s) => [box(-1, h * 0.69 - s / 2, w * 0.64 + 1, s), box(w * 0.34, h * 0.31 - s / 2, w * 0.32, s)] },
  ":": { wide: 0.3, cut: (w, h) => [box(-1, -1, w + 2, h * 0.2), box(-1, h * 0.42, w + 2, h * 0.16), box(-1, h * 0.8, w + 2, h)] },
  " ": { wide: 0.3, cut: (w, h) => [box(-1, -1, w + 2, h + 2)] },
};

export type Wall = {
  /** Every row is stretched to the full width. */
  rows: string[];
  width: number;
  /** The height of a letter. */
  letter: number;
  /** Turn it inside out: each letter is a hole in a slab of its own. */
  sealed?: boolean;
};
export type Placed = { x: number; y: number; w: number; h: number; r: number[]; cuts: Shape[] };

export const wallHeight = (wall: Wall) => wall.letter * wall.rows.length + GAP * (wall.rows.length - 1);

/** Where every letter goes, with its cuts kept inside its own space. */
export function place(wall: Wall): Placed[] {
  const h = wall.letter;
  return wall.rows.flatMap((row, j) => {
    const glyphs = [...row].map((ch) => LETTERS[ch]);
    const unit = (wall.width - GAP * (glyphs.length - 1)) / glyphs.reduce((n, g) => n + (g.wide ?? 1), 0);
    let x = 0;
    return glyphs.map((g) => {
      const w = unit * (g.wide ?? 1);
      /* Narrow letters keep their proportions: thinner cuts, tighter corners. */
      const fit = Math.min(1, unit / 52);
      const at = {
        x,
        y: j * (h + GAP),
        w,
        h,
        r: (g.r ?? [0, 0, 0, 0]).map((r) => Math.min(r * fit, w / 2)),
        cuts: g.cut(w, h, SLIT * fit).map((s) => s.map(([a, b]) => [Math.min(w + 1, Math.max(-1, a)), Math.min(h + 1, Math.max(-1, b))])),
      };
      x += w + GAP;
      return at;
    });
  });
}

export function drawWall(wall: Wall, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((wall.width + PAD * 2) * scale);
  canvas.height = Math.round((wallHeight(wall) + PAD * 2) * scale);
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  const paint = (l: Placed) => {
    c.save();
    c.translate(l.x, l.y);
    c.beginPath();
    c.roundRect(0, 0, l.w, l.h, l.r);
    c.clip();
    c.fillRect(0, 0, l.w, l.h);
    c.globalCompositeOperation = "destination-out";
    for (const cut of l.cuts) {
      c.beginPath();
      cut.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    }
    c.restore();
  };
  c.setTransform(scale, 0, 0, scale, PAD * scale, PAD * scale);
  if (!wall.sealed) place(wall).forEach(paint);
  else {
    const n = wall.rows[0].length;
    const gap = 16;
    const w = (wall.width - gap * (n - 1)) / n;
    [...wall.rows[0]].forEach((ch, i) => {
      const hole = { w: w * 0.46, h: wall.letter * 0.56 };
      const cut = document.createElement("canvas");
      cut.width = canvas.width;
      cut.height = canvas.height;
      const k = cut.getContext("2d")!;
      const [glyph] = place({ rows: [ch], width: hole.w, letter: hole.h });
      k.setTransform(scale, 0, 0, scale, (PAD + i * (w + gap) + (w - hole.w) / 2) * scale, (PAD + wall.letter * 0.2) * scale);
      k.beginPath();
      k.roundRect(0, 0, glyph.w, glyph.h, glyph.r);
      k.fill();
      k.globalCompositeOperation = "destination-out";
      for (const shape of glyph.cuts) {
        k.beginPath();
        shape.forEach(([x, y], q) => (q ? k.lineTo(x, y) : k.moveTo(x, y)));
        k.closePath();
        k.fill();
      }
      c.fillRect(i * (w + gap), 0, w, wall.letter);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "destination-out";
      c.drawImage(cut, 0, 0);
      c.restore();
    });
  }
  return canvas;
}

/** Distance to the nearest slab edge at every point: minus inside. */
export function distances(canvas: HTMLCanvasElement, scale: number) {
  const { width: w, height: h } = canvas;
  const px = canvas.getContext("2d")!.getImageData(0, 0, w, h).data;
  const far = 1e6;
  const pass = (f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) => {
    let k = 0;
    v[0] = 0;
    z[0] = -far;
    z[1] = far;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      }
      v[++k] = q;
      z[k] = s;
      z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  const field = (inside: boolean) => {
    const g = new Float64Array(w * h);
    /* Half-covered pixels start part of the way, which keeps curves smooth. */
    for (let i = 0; i < w * h; i++) {
      const a = px[i * 4 + 3] / 255;
      const on = inside ? a : 1 - a;
      g[i] = on === 1 ? 0 : on === 0 ? far : Math.max(0, 0.5 - on) ** 2;
    }
    const n = Math.max(w, h);
    const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = g[y * w + x];
      pass(f, h, d, v, z);
      for (let y = 0; y < h; y++) g[y * w + x] = d[y];
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) f[x] = g[y * w + x];
      pass(f, w, d, v, z);
      for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]);
    }
    return g;
  };
  const out = field(true);
  const into = field(false);
  return Float32Array.from(out, (o, i) => (o - into[i]) / scale);
}
