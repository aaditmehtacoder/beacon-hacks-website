/**
 * A wall of slabs at night: a lamp behind it, fog all round it, black
 * water at its feet. Every ray through the fog asks one question many
 * times over: can this point see the lamp, or is a letter in the way?
 */
import { distances, drawWall, PAD, wallHeight, type Wall } from "./letters";

export type Lens = {
  zoom: number;
  /** The share of the picture's width and height the wall may fill. */
  across: number;
  up: number;
  /** Eye height in metres, and where the waterline sits (-1 to 1). */
  eye: number;
  line: number;
};

export type SceneOptions = {
  /** One wall, or several the same size that can turn into each other. */
  walls: Wall[];
  /** Metres to a wall unit. */
  metres: number;
  lens: (aspect: number) => Lens;
  power?: number;
  /** The most pixels to draw for each CSS pixel. */
  sharp?: number;
  /** Where the camera goes through, in wall units. */
  door?: { x: number; y: number };
  still?: boolean;
  onReady?: () => void;
};

export type Beacon = {
  /** 0 in front of the wall, 1 through it and into the light. */
  setDepth(depth: number): void;
  /** Where the lamp should be, in CSS pixels; null lets it wander. */
  aim(point: { x: number; y: number } | null): void;
  /** Turn the wall into another one, with the lamp at that hour of the
      day: 0 as the doors open, 1 at the awards. */
  show(index: number, hour: number): void;
  dispose(): void;
};

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const frag = (K: number, W: number, HT: number, morph: boolean) => `#version 300 es
precision highp float;
uniform sampler2D DST, COV, NOI, DST2, COV2; uniform vec2 R, SHIFT; uniform vec3 EYE, LAMP, EXT; uniform float ZOOM, T, POWER, FLOOD, TURN;
out vec4 o;
const vec2 WALL = vec2(${W.toFixed(4)}, ${HT.toFixed(4)}); const float PADM = ${(PAD * K).toFixed(4)}, DEEP = 1.15, FAR = 60.;
${morph
  ? "float dst(vec2 u){ return mix(texture(DST, u).r, texture(DST2, u).r, TURN); } float cov(vec2 u, float l){ return mix(textureLod(COV, u, l).r, textureLod(COV2, u, l).r, TURN); }"
  : "float dst(vec2 u){ return texture(DST, u).r; } float cov(vec2 u, float l){ return textureLod(COV, u, l).r; }"}
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 onWall(vec2 p){ return vec2(p.x + WALL.x * .5 + PADM, WALL.y - p.y + PADM) / (WALL + 2. * PADM); }
float flat_(vec2 p){ vec2 u = onWall(p), c = clamp(u, 0., 1.); return dst(c) * ${K} + length((u - c) * (WALL + 2. * PADM)); }
float map(vec3 p){ vec2 d = vec2(flat_(p.xy), abs(p.z) - DEEP); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
/* How much of the lamp a point can see past the letters. */
float sees(vec3 p, float soft, int n){ if (p.z > DEEP) return 1.; vec3 d = LAMP - p; float v = 1., a = max(p.z, -DEEP);
  for (int i = 0; i < n; i++) { float z = mix(a, DEEP, (float(i) + (p.z < -DEEP ? 0. : .35)) / float(n - 1)); if (z > DEEP) break; float k = (z - p.z) / d.z; vec2 u = onWall(p.xy + d.xy * k);
    if (any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) continue; v = min(v, 1. - cov(u, soft + 1.8 * (1. - k))); }
  return v; }
float mist(vec3 p){ float a = textureLod(NOI, p.xy * .021 + p.z * vec2(.017, .011) + T * vec2(.004, .0015), 0.).r, b = textureLod(NOI, p.zy * .055 + p.x * .031 - T * vec2(.007, .002), 0.).g;
  return (.35 + 1.5 * smoothstep(.32, .72, a * .6 + b * .4)) * (.55 + .9 * exp(-max(p.y, 0.) * .28)); }
vec3 glowAt(vec3 p){ float d2 = dot(LAMP - p, LAMP - p); return exp(-EXT * sqrt(d2) * 1.5) / (d2 + 1.2); }
vec3 fog(vec3 ro, vec3 rd, float far, int n, float j){
  vec3 c = vec3(0.); float last = 0., near = max(dot(LAMP - ro, rd), 0.);
  /* Steps crowd toward the wall, where the light is. */
  for (int i = 0; i < n; i++) { float e = (float(i) + j) / float(n), t = far * mix(e, e * e, .25), dt = far / float(n) * mix(1., 2. * e, .25);
    vec3 p = ro + rd * t; if (p.y < 0.) break; float v = sees(p, .6, 4);
    if (v > .003) { float cs = dot(rd, normalize(LAMP - p)); float ph = .28 + 1.35 * pow(max(cs, 0.), 7.) + .35 * max(cs, 0.); c += glowAt(p) * v * mist(p) * ph * exp(-EXT * t * .55) * dt; } }
  return c * POWER; }
float hitWall(vec3 ro, vec3 rd, float far, int n){
  float a = (-DEEP - .05 - ro.z) / rd.z, b = (DEEP + .05 - ro.z) / rd.z; float t = max(min(a, b), 0.), e = min(max(a, b), far), d = 1.;
  for (int i = 0; i < n; i++) { if (t > e) return -1.; d = map(ro + rd * t); if (d < .0025) return t; t += max(d, .004); }
  /* Out of steps while skimming a face: that is the face. */
  return d < .06 ? t : -1.; }
vec3 slab(vec3 p, vec3 rd, bool front){
  vec2 e = vec2(.03, 0.); vec3 n = front ? vec3(0., 0., -1.) : normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
  vec3 l = LAMP - p; float d2 = dot(l, l); l /= sqrt(d2); float v = smoothstep(0., .8, sees(p + n * .09, 1.2, 9));
  float grit = texture(NOI, p.xy * .35 + p.z * .4).r * .7 + texture(NOI, p.xy * 1.7).g * .3; float wet = smoothstep(1.6, 0., p.y);
  vec3 base = vec3(.055, .05, .046) * (.55 + .9 * grit) * (1. - .5 * wet);
  vec3 c = base * max(dot(n, l), 0.) * v * 60. * glowAt(p) * POWER;
  vec3 h = normalize(l - rd); c += pow(max(dot(n, h), 0.), 28.) * v * glowAt(p) * POWER * (.8 + 2. * wet) * grit * 3.;
  /* grazing light off the lit fog, so the faces are not dead black */
  c += vec3(.16, .045, .014) * base * POWER * .035 * (.4 + pow(1. - abs(dot(n, rd)), 2.) * 3.) * (1. + 1.5 * exp(-p.y * .5));
  return c; }
bool struck = false;
vec3 look(vec3 ro, vec3 rd, float far, int n, float j, bool full, bool past){ vec3 r0 = ro;
  float t = -1.; float tf = (-DEEP - ro.z) / rd.z; bool front = false;
  if (tf > 0. && tf < far) { vec2 q = ro.xy + rd.xy * tf; if (flat_(q) < 0. && !past) { t = tf; front = true; }
    /* Looking past an edge: step just outside the letter first. */
    if (past) { vec2 k = vec2(.02, 0.); ro.xy += normalize(vec2(flat_(q + k.xy) - flat_(q - k.xy), flat_(q + k.yx) - flat_(q - k.yx)) + 1e-5) * tf * 6. / (R.y * ZOOM); } }
  if (!front) t = hitWall(past ? ro + rd * max(tf + .03, 0.) : ro, rd, far, full ? 56 : 24); if (past && t >= 0.) t += max(tf + .03, 0.); struck = t > 0.; float end = struck ? t : far; vec3 c = vec3(0.);
  if (t > 0.) c = slab(ro + rd * t, rd, front) * exp(-EXT * t * .4);
  c += fog(r0, rd, min(end, FAR * .55), n, j);
  if (t < 0.) { vec3 l = LAMP - ro; float L = length(l), a = acos(clamp(dot(rd, l / L), -1., 1.)) * L; c += vec3(1., .86, .6) * POWER * (1.6 * smoothstep(.34, .2, a) + .05 / (a * a + .05)) * step(L, far + 1.); }
  return c; }
vec3 film(vec3 c){ c = mat3(.842479, .0423283, .0423757, .0784336, .878469, .0784336, .0792237, .0791661, .879143) * c;
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2;
  c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
  c = pow(max(c, 0.), vec3(1.42)); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * 1.45;
  return mat3(1.19688, -.0528969, -.0529716, -.0980209, 1.1519, -.0980435, -.0990297, -.0989612, 1.15107) * c; }
void main(){
  vec2 fc = gl_FragCoord.xy, uv = (fc * 2. - R) / R.y; vec3 rd = normalize(vec3(uv + SHIFT, ZOOM)), ro = EYE;
  float j = h21(fc + fract(T * 7.13) * 137.);
  float tw = rd.y < -.0005 ? -ro.y / rd.y : FAR; vec3 col = look(ro, rd, min(tw, FAR), 32, j, true, false); bool wall = struck;
  /* Smooth the front edges: where one crosses a pixel, look past it too. */
  float tf = (-DEEP - ro.z) / rd.z; if (tf > 0. && tf < tw) { float px = tf * 1.5 / (R.y * ZOOM), sd = flat_(ro.xy + rd.xy * tf) / px; if (sd < 0. && sd > -1.6) col = mix(look(ro, rd, min(tw, FAR), 12, j, true, true), col, clamp(-sd / 1.6, 0., 1.)); }
  if (tw < FAR) { vec3 p = ro + rd * tw; if (!wall) {
    vec2 g = (texture(NOI, p.xz * .045 + T * vec2(.006, -.004)).ba - .5) * .1 + (texture(NOI, p.zx * .16 - T * vec2(.011, .013)).ba - .5) * .085;
    vec3 n = normalize(vec3(-g.x, 1., -g.y)), rr = reflect(rd, n); rr.y = max(rr.y, .003); float F = .04 + .96 * pow(1. - max(dot(n, -rd), 0.), 4.);
    vec3 m = look(p + vec3(0., .02, 0.), normalize(rr), FAR * .45, 11, j, false, false);
    vec3 l = LAMP - p; float v = sees(p + vec3(0., .05, 0.), .5, 5); vec3 h = normalize(normalize(l) - rd);
    m += vec3(1.2) * glowAt(p) * POWER * v * pow(max(dot(n, h), 0.), 180.) * 14.;
    col += m * F * .85 * exp(-EXT * tw * .5); } }
  vec2 s = fc / R - .5; col *= 1. - .5 * dot(s, s);
  col = clamp(film(max(col, 0.)), 0., 1.); col += (h21(fc + fract(T) * 61.) - .5) * .03;
  /* into the light: ends on the exact yellow of the page below */
  o = vec4(mix(col, vec3(1., .780392, .172549), FLOOD), 1.); }`;

const NOISE = `#version 300 es
precision highp float; out vec4 o;
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 a = mod(i, per), b = mod(i + 1., per);
  return mix(mix(h21(a), h21(vec2(b.x, a.y)), f.x), mix(h21(vec2(a.x, b.y)), h21(b), f.x), f.y); }
float fb(vec2 uv, float per, float s){ float a = 0., w = .5, n = 0.; for (int i = 0; i < 6; i++) { a += w * vn(uv * per + s, per); n += w; per *= 2.; w *= .5; } return a / n; }
void main(){ vec2 u = gl_FragCoord.xy / 512.; float e = 1. / 512.;
  vec2 g = vec2(fb(u + vec2(e, 0.), 8., 5.) - fb(u - vec2(e, 0.), 8., 5.), fb(u + vec2(0., e), 8., 5.) - fb(u - vec2(0., e), 8., 5.));
  o = vec4(fb(u, 4., 0.), fb(u, 8., 31.), clamp(g * 9. + .5, 0., 1.)); }`;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The scene fills up to a screen, so only the part on screen is drawn. */
const MARGIN = 220;

export function createBeacon(
  canvas: HTMLCanvasElement,
  { walls, metres: K, lens, power = 60, sharp = 1.35, door: cut, still = false, onReady }: SceneOptions,
): Beacon | null {
  const W = walls[0].width * K;
  const HT = wallHeight(walls[0]) * K;
  const morph = walls.length > 1;
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = (source: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, source]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n") || "link");
    return p;
  };
  const texture = (unit: number, wrap: number, mips: boolean, fill: () => void) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    fill();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    return t;
  };

  let view: WebGLProgram;
  const shapes: { dst: WebGLTexture; cov: WebGLTexture }[] = [];
  try {
    gl.bindVertexArray(gl.createVertexArray());
    view = program(frag(K, W, HT, morph));
    const noise = texture(2, gl.REPEAT, true, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noise, 0);
    gl.viewport(0, 0, 512, 512);
    gl.useProgram(program(NOISE));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    /* Tall letters are for phones, and walls that turn into each other are
       only read for a moment: both can be measured more coarsely. */
    const fine = morph || walls[0].letter > 200 ? 1.6 : 2.5;
    for (const wall of walls) {
      const mask = drawWall(wall, fine);
      const dst = texture(0, gl.CLAMP_TO_EDGE, false, () =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, mask.width, mask.height, 0, gl.RED, gl.FLOAT, distances(mask, fine)),
      );
      const cover = drawWall(wall, 3);
      const px = cover.getContext("2d")!.getImageData(0, 0, cover.width, cover.height).data;
      const a = new Uint8Array(cover.width * cover.height);
      for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3];
      const cov = texture(1, gl.CLAMP_TO_EDGE, true, () => {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cover.width, cover.height, 0, gl.RED, gl.UNSIGNED_BYTE, a);
        gl.generateMipmap(gl.TEXTURE_2D);
      });
      shapes.push({ dst, cov });
    }
  } catch (error) {
    console.error(error);
    return null;
  }
  gl.useProgram(view);
  const u = (n: string) => gl.getUniformLocation(view, n);
  const at = { R: u("R"), SHIFT: u("SHIFT"), EYE: u("EYE"), LAMP: u("LAMP"), ZOOM: u("ZOOM"), T: u("T"), POWER: u("POWER"), FLOOD: u("FLOOD"), EXT: u("EXT"), TURN: u("TURN") };
  gl.uniform1i(u("DST"), 0);
  gl.uniform1i(u("COV"), 1);
  gl.uniform1i(u("NOI"), 2);
  gl.uniform1i(u("DST2"), 3);
  gl.uniform1i(u("COV2"), 4);
  gl.enable(gl.SCISSOR_TEST);

  const door = cut ? { x: cut.x * K - W / 2, y: HT - cut.y * K } : { x: 0, y: HT / 2 };
  let from = 0;
  let to = 0;
  let turned = 1;
  /** The hour the lamp stands at, when it keeps time. */
  let hour: number | null = null;
  let shownHour = 0;
  const load = () => {
    [shapes[from].dst, shapes[from].cov, shapes[to].dst, shapes[to].cov].forEach((tex, i) => {
      gl.activeTexture(gl.TEXTURE0 + [0, 1, 3, 4][i]);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    });
  };
  load();
  const atHour = (h: number) => ({ x: (h - 0.5) * W * 0.94, y: HT * (0.3 + 0.62 * Math.sin(Math.PI * Math.min(1, h * 1.04))) });
  let depth = 0;
  let want: { x: number; y: number } | null = null;
  const lamp = { x: -W * 0.16, y: HT * 0.6 };
  let scale = Math.min(window.devicePixelRatio || 1, sharp);
  let raf = 0;
  let last = 0;
  let clock = 0;
  let slow = 0;
  let visible = true;
  let dead = false;
  let ready = false;

  function camera() {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    const l = lens(aspect);
    /* Stand back until the wall spans its share of the width, or its height
       fits. The waterline is set by shifting the lens, so the slabs stay
       upright. */
    const back = Math.max((W * l.zoom) / (2 * aspect * l.across), (HT * l.zoom) / (2 * l.up)) + 1.15;
    return { ...l, back };
  }

  function paint() {
    const w = Math.max(2, Math.round(canvas.clientWidth * scale));
    const h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const c = camera();
    const go = depth * depth * (1.6 - 0.6 * depth);
    const turn = smooth(0, 0.75, depth);
    const sway = 1 - turn;
    gl!.viewport(0, 0, w, h);
    const box = canvas.getBoundingClientRect();
    const low = clamp((box.bottom - window.innerHeight - MARGIN) / box.height) * h;
    const high = clamp((box.bottom + MARGIN) / box.height) * h;
    gl!.scissor(0, Math.floor(low), w, Math.max(1, Math.ceil(high - low)));
    gl!.uniform2f(at.R, w, h);
    gl!.uniform1f(at.ZOOM, c.zoom);
    /* The wall's foot sits at the waterline height on screen. */
    const foot = -(c.eye * c.zoom) / c.back;
    gl!.uniform2f(at.SHIFT, 0, (foot - c.line) * sway);
    gl!.uniform3f(at.EYE, lamp.x * 0.07 * sway + door.x * turn, c.eye + (door.y - c.eye) * turn, -c.back + (c.back + 2.2) * go);
    gl!.uniform3f(at.LAMP, lamp.x + (door.x - lamp.x) * turn, lamp.y + (door.y - lamp.y) * turn, 6.5);
    gl!.uniform1f(at.T, still ? 12 : 12 + clock);
    /* The lamp catches, dips, then holds. */
    const strike = still ? 1 : smooth(0.15, 0.4, clock) * (1 - 0.75 * smooth(0.45, 0.6, clock)) + smooth(0.75, 2.4, clock) * 1;
    gl!.uniform1f(at.POWER, power * strike * (hour === null ? 1 : 1.15 - 0.6 * smooth(0.62, 1, shownHour)) * (still ? 1 : 1 + 0.03 * Math.sin(clock * 9.1) * Math.sin(clock * 3.7)));
    /* Early light is pale, and it reddens toward night. */
    const red = hour === null ? 0.5 : smooth(0.1, 0.95, shownHour);
    gl!.uniform3f(at.EXT, 0.02 + 0.02 * red, 0.05 + 0.08 * red, 0.12 + 0.22 * red);
    gl!.uniform1f(at.TURN, turned * turned * (3 - 2 * turned));
    gl!.uniform1f(at.FLOOD, smooth(0.72, 0.98, depth));
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function frame(now: number) {
    raf = 0;
    if (dead) return;
    const gap = now - last;
    const dt = Math.min(gap / 1000, 0.1);
    last = now;
    if (!still) {
      clock += ready ? dt : 0;
      if (turned < 1) turned = Math.min(1, turned + dt / 0.55);
      if (hour !== null) shownHour += (hour - shownHour) * (1 - Math.exp(-dt * 4));
      const wander = { x: Math.sin(clock * 0.33 - 0.36) * W * 0.46, y: HT * (0.58 + Math.sin(clock * 0.21) * 0.25) };
      const sun = atHour(shownHour);
      const goal =
        hour === null ? (want ?? wander) : want ? { x: sun.x * 0.6 + want.x * 0.4, y: sun.y * 0.6 + want.y * 0.4 } : { x: sun.x, y: sun.y + Math.sin(clock * 0.5) * HT * 0.04 };
      const k = 1 - Math.exp(-dt * (want || hour !== null ? 5 : 1.1));
      lamp.x += (goal.x - lamp.x) * k;
      lamp.y += (goal.y - lamp.y) * k;
      slow = gap > 21 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 20 && scale > 0.5) {
        scale = Math.max(0.5, scale * 0.8);
        slow = 0;
      }
    }
    paint();
    if (!ready) {
      ready = true;
      onReady?.();
    }
    if (!still) queue();
  }
  function queue() {
    if (!raf && visible && !dead) raf = requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(queue);
  ro.observe(canvas);
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      last = performance.now();
      /* Off screen it holds no picture, which is most of what it costs. */
      if (!visible) canvas.width = canvas.height = 1;
      queue();
    },
    { rootMargin: "200px" },
  );
  io.observe(canvas);

  return {
    setDepth(d) {
      if (d === depth) return;
      depth = d;
      queue();
    },
    aim(point) {
      if (!point) {
        want = null;
        return;
      }
      const c = camera();
      const h = canvas.clientHeight;
      const reach = (c.back + 6.5) / c.zoom;
      const foot = -(c.eye * c.zoom) / c.back;
      want = {
        x: clamp(((point.x * 2 - canvas.clientWidth) / h) * reach, -W * 0.75, W * 0.75),
        y: clamp(((h - point.y * 2) / h + foot - c.line) * reach + c.eye, 0.6, HT * 1.25),
      };
      queue();
    },
    show(index, h) {
      hour = h;
      if (index !== to) {
        from = to;
        to = index;
        turned = still || !ready ? 1 : 0;
        load();
      }
      if (still || !ready) {
        shownHour = h;
        Object.assign(lamp, atHour(h));
      }
      queue();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    },
  };
}
