"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { distances, drawWall, PAD, wallHeight, type Wall } from "./letters";

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/* Seen from straight above: letters standing on the yellow, a lamp held
   over them, and the shadows they throw. The further from the lamp, the
   longer the shadow. */
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D DST; uniform vec2 R, WALL, AT; uniform float UNIT; uniform vec3 LAMP; out vec4 o;
const float PADM = ${PAD.toFixed(1)};
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float d(vec2 p){ vec2 u = (p + PADM) / (WALL + 2. * PADM), c = clamp(u, 0., 1.); return texture(DST, c).r + length((u - c) * (WALL + 2. * PADM)); }
void main(){
  vec2 fc = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y), p = (fc - AT) / UNIT; vec2 to = LAMP.xy - p; float L = length(to); vec2 dir = to / L;
  float lit = 1., t = .4 + .8 * h21(fc);
  for (int i = 0; i < 72; i++) { if (t > min(L * .3, 110.)) break; float s = d(p + dir * t); lit = min(lit, .5 + .5 * s / (.012 * t + .3)); if (lit <= 0.) break; t += clamp(abs(s) * .85, .7, 40.); }
  lit = smoothstep(0., 1., clamp(lit, 0., 1.));
  /* Shadows fade with distance, and go before the edges of the section. */
  float edge = smoothstep(0., .16, fc.y / R.y) * smoothstep(1., .8, fc.y / R.y);
  float dark = (1. - lit) * edge * LAMP.z * (.55 + .45 * exp(-L * .003));
  vec3 yellow = vec3(1., .780392, .172549), c = yellow;
  c = mix(c, vec3(1., .93, .62), exp(-L * L / 9000.) * .9 * edge * LAMP.z);
  c = mix(c, vec3(.93, .5, .0), dark);
  c = mix(vec3(0.), c, smoothstep(-.5, .5, d(p) * UNIT));
  o = vec4(c, 1.); }`;

/**
 * A heading as letters standing on the yellow page. `children` is the same
 * heading lying flat: it holds the space, and stays if there is no WebGL.
 */
export function Floor({ wall, className = "", children }: { wall: Wall; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = JSON.stringify(wall);

  useEffect(() => {
    const wall: Wall = JSON.parse(words);
    const el = canvas.current!;
    const flat = root.current!;
    /* The other screen size's heading, which is not shown. */
    if (!el.getClientRects().length) return;
    const gl = el.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    gl.bindVertexArray(gl.createVertexArray());
    const mask = drawWall(wall, 2);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, mask.width, mask.height, 0, gl.RED, gl.FLOAT, distances(mask, 2));
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
    const u = (n: string) => gl.getUniformLocation(p, n);
    const at = { R: u("R"), WALL: u("WALL"), AT: u("AT"), UNIT: u("UNIT"), LAMP: u("LAMP") };
    const H = wallHeight(wall);
    const lamp = { x: wall.width * 0.36, y: H * 0.5, on: still ? 1 : 0 };
    let want: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = false;

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const box = el.getBoundingClientRect();
      const text = flat.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(box.width * dpr);
      const h = Math.round(box.height * dpr);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      const unit = text.width / wall.width;
      if (!still) {
        clock += dt;
        lamp.on = Math.min(1, lamp.on + dt / 0.9);
        const goal = want
          ? { x: (want.x - text.left) / unit, y: (want.y - text.top) / unit }
          : { x: wall.width * (0.5 + 0.42 * Math.sin(clock * 0.35 - 0.4)), y: H * (0.5 + 0.34 * Math.sin(clock * 0.23)) };
        const k = 1 - Math.exp(-dt * (want ? 6 : 1.2));
        lamp.x += (goal.x - lamp.x) * k;
        lamp.y += (goal.y - lamp.y) * k;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(at.R, w, h);
      gl.uniform2f(at.WALL, wall.width, H);
      gl.uniform2f(at.AT, (text.left - box.left) * dpr, (text.top - box.top) * dpr);
      gl.uniform1f(at.UNIT, unit * dpr);
      gl.uniform3f(at.LAMP, lamp.x, lamp.y, lamp.on);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.style.opacity = "1";
      if (!still) queue();
    };
    const queue = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        last = performance.now();
        queue();
      },
      { rootMargin: "100px" },
    );
    io.observe(el);
    const ro = new ResizeObserver(queue);
    ro.observe(el);
    let idle = 0;
    const onMove = (e: PointerEvent) => {
      want = { x: e.clientX, y: e.clientY };
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (want = null), 4000);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, [words]);

  return (
    <div className={className}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full opacity-0" />
      <div ref={root}>{children}</div>
    </div>
  );
}
