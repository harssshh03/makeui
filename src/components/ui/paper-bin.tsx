"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowUUpLeftIcon, HandPointingIcon, TrashIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface BinFile {
  id: string;
  name: string;
  /** What is printed on the page: an <svg> with viewBox="0 0 84 108" and colours of its own. It crumples along with the paper. */
  art?: React.ReactElement;
}

export interface PaperBinProps {
  /** Every file, also the ones in the bin. Leave a file out and it is gone for good, along with its paper. */
  files: BinFile[];
  /** The ids of the files in the bin, the last one on top. Add one and it is thrown, take one out and it comes back. */
  binned: string[];
  /** Called when somebody throws a file away or takes one back. */
  onBinnedChange: (ids: string[]) => void;
  /** Writes the name under each sheet. Without it, only screen readers hear it. */
  names?: boolean;
  /** Colour of the wire. */
  color?: string;
  /** One line under the sheets that says what to do. It goes away after the first throw. Pass an empty text to leave it out. */
  hint?: string;
  /** Shows how it works: a hand presses a sheet, and it is thrown and comes back. The hand stays until somebody presses one. */
  peek?: boolean;
  /** Classes for the outer box, such as its width. */
  className?: string;
}

/** The size of a sheet, of the ball it becomes, and the mesh it is made of. */
const [W, H, R] = [84, 108, 21];
const [NX, NY] = [25, 32];
const COUNT = NX * NY;
/** How many pictures of the crumpling are kept. In between they are mixed. */
const FRAMES = 40;
/** Room around the piece for sheets that fly past its edges. */
const ROOM = 56;
const PULL = 2500;
/** How much the air holds back a ball of paper on its way across. */
const DRAG = 3.6;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (k: number) => k * k * (3 - 2 * k);

/** Numbers that look random, and are the same every time. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Crumples a sheet for real, once: threads that cannot stretch, squeezed from all sides by flat hands that close in.
 * Every step is kept, so that it can be played at any speed, and backwards. It stops for breath after every step.
 */
function* crumple(seed: number): Generator<void, Float32Array> {
  const random = dice(seed);
  const p = new Float32Array(COUNT * 3);
  const old = new Float32Array(COUNT * 3);
  const waves = Array.from({ length: 5 }, () => [random() * 6.28, 0.035 + random() * 0.07, random() * 6.28, 0.5 + random()] as const);
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const [x, y, n] = [(i / (NX - 1) - 0.5) * W, (j / (NY - 1) - 0.5) * H, (j * NX + i) * 3];
      p[n] = x;
      p[n + 1] = y;
      p[n + 2] = waves.reduce((z, [way, often, off, high]) => z + high * Math.sin((x * Math.cos(way) + y * Math.sin(way)) * often * 2 + off), 0);
    }
  old.set(p);

  const threads: number[] = [];
  const tie = (a: number, b: number, k: number) => threads.push(a * 3, b * 3, Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!), k);
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const n = j * NX + i;
      if (i < NX - 1) tie(n, n + 1, 0.5);
      if (j < NY - 1) tie(n, n + NX, 0.5);
      if (i < NX - 1 && j < NY - 1) {
        tie(n, n + NX + 1, 0.4);
        tie(n + 1, n + NX, 0.4);
      }
      // These keep it from folding sharper than paper does.
      if (i < NX - 2) tie(n, n + 2, 0.05);
      if (j < NY - 2) tie(n, n + 2 * NX, 0.05);
    }

  const hands = Array.from({ length: 24 }, (_, k) => {
    const z = 1 - (2 * k + 1) / 24;
    const [flat, a] = [Math.sqrt(1 - z * z), k * 2.399963 + random() * 0.7];
    const n = [flat * Math.cos(a), flat * Math.sin(a), z] as const;
    const far = Math.abs(n[0]) * (W / 2) + Math.abs(n[1]) * (H / 2) + Math.abs(n[2]) * 7;
    return { n, far, to: R * (0.84 + random() * 0.26), late: random() * 0.22 };
  });

  const films = new Float32Array(FRAMES * COUNT * 6);
  keep(films, 0, p, true);
  const steps = (FRAMES - 1) * 2;
  for (let s = 1; s <= steps; s++) {
    for (let n = 0; n < p.length; n++) {
      const v = (p[n]! - old[n]!) * 0.8;
      old[n] = p[n]!;
      p[n] = p[n]! + v;
    }
    const walls = hands.map(({ n, far, to, late }) => [...n, lerp(far, to, smooth(clamp((s / steps - late * (1 - s / steps)) / 0.94, 0, 1)))] as const);
    for (let round = 0; round < 9; round++) {
      for (let t = 0; t < threads.length; t += 4) {
        const [a, b] = [threads[t]!, threads[t + 1]!];
        const dx = p[b]! - p[a]!;
        const dy = p[b + 1]! - p[a + 1]!;
        const dz = p[b + 2]! - p[a + 2]!;
        const long = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const by = ((long - threads[t + 2]!) / long) * threads[t + 3]!;
        p[a] = p[a]! + dx * by;
        p[a + 1] = p[a + 1]! + dy * by;
        p[a + 2] = p[a + 2]! + dz * by;
        p[b] = p[b]! - dx * by;
        p[b + 1] = p[b + 1]! - dy * by;
        p[b + 2] = p[b + 2]! - dz * by;
      }
      if (round % 3 !== 2) continue;
      for (const [nx, ny, nz, far] of walls)
        for (let n = 0; n < p.length; n += 3) {
          const over = p[n]! * nx + p[n + 1]! * ny + p[n + 2]! * nz - far;
          if (over <= 0) continue;
          p[n] = p[n]! - nx * over;
          p[n + 1] = p[n + 1]! - ny * over;
          p[n + 2] = p[n + 2]! - nz * over;
        }
    }
    if (s % 2 === 0) keep(films, s / 2, p, false);
    yield;
  }
  return films;
}

/** Keeps one picture: where every point is, and which way the paper looks there. */
function keep(films: Float32Array, frame: number, p: Float32Array, flat: boolean) {
  const at = frame * COUNT * 6;
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const n = (j * NX + i) * 3;
      const [l, r] = [(j * NX + Math.max(0, i - 1)) * 3, (j * NX + Math.min(NX - 1, i + 1)) * 3];
      const [u, d] = [(Math.max(0, j - 1) * NX + i) * 3, (Math.min(NY - 1, j + 1) * NX + i) * 3];
      const [ax, ay, az] = [p[r]! - p[l]!, p[r + 1]! - p[l + 1]!, p[r + 2]! - p[l + 2]!];
      const [bx, by, bz] = [p[d]! - p[u]!, p[d + 1]! - p[u + 1]!, p[d + 2]! - p[u + 2]!];
      const [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
      const long = Math.hypot(nx, ny, nz) || 1;
      films.set(flat ? [p[n]!, p[n + 1]!, 0, 0, 0, 1] : [p[n]!, p[n + 1]!, p[n + 2]!, nx / long, ny / long, nz / long], at + (j * NX + i) * 6);
    }
}

/** Two ways to crumple, shared by every bin on the page. */
const BALLS: { work?: Generator<void, Float32Array>; films?: Float32Array }[] = [{}, {}];
function filmsOf(which: number, until = Infinity): Float32Array | undefined {
  const ball = BALLS[which]!;
  if (ball.films) return ball.films;
  ball.work ??= crumple(which * 977 + 11);
  do {
    const step = ball.work.next();
    if (step.done) return (ball.films = step.value);
  } while (performance.now() < until);
  return undefined;
}

const VERTEX = `#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 na;layout(location=2) in vec3 b;layout(location=3) in vec3 nb;layout(location=4) in vec2 uv;
uniform mat3 spin;uniform vec4 at;uniform vec2 view;uniform float mixed;
out vec3 pos;out vec3 nor;out vec2 st;out float deep;
void main(){vec3 p=mix(a,b,mixed);deep=length(p);p=spin*p*at.w;nor=spin*mix(na,nb,mixed);pos=p;st=uv;
vec2 s=(at.xy+p.xy*(1.+p.z/760.))/view*2.-1.;gl_Position=vec4(s.x,-s.y,-(at.z+p.z)/500.,1.);}`;
/* White paper: light from the top left, a cool shade in the folds, and the print only on the front. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 pos;in vec3 nor;in vec2 st;in float deep;uniform sampler2D print;uniform float rough;uniform float ball;out vec4 color;
const vec3 L=vec3(-.40,-.54,.74);
void main(){vec4 ink=texture(print,st);
vec3 f=normalize(cross(dFdx(pos),dFdy(pos)));if(f.z<0.)f=-f;
vec3 n=normalize(nor+vec3(0.,0.,1e-4));if(n.z<0.)n=-n;n=normalize(mix(n,f,.5));
float lit=dot(n,L)-L.z;
float s=1.+rough*(-.05+(lit>0.?lit*.34:lit*.62));
s*=mix(1.,smoothstep(2.,19.,deep)*.32+.68,ball);
vec3 paper=gl_FrontFacing?ink.rgb:vec3(.965,.965,.975);
color=vec4(paper*mix(vec3(.55,.56,.68),vec3(1.),clamp(s,0.,1.)),1.)*ink.a;}`;

type Spin = [x: number, y: number, z: number];
type Item = {
  id: string;
  which: number;
  /** In the hand, on its way in, in the bin, on its way back, or being emptied out. */
  mode: "held" | "push" | "air" | "bin" | "back" | "gone";
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  /** How crumpled it is: 0 is a flat sheet, 1 is a ball. */
  c: number;
  size: number;
  spin: Spin;
  turning: Spin;
  /** It is in the basket, behind the front of it. */
  inside: boolean;
  /** How long it flies, and where it goes through the opening. */
  flight: number;
  over: number;
  /** Seconds in this mode. */
  t: number;
  wait: number;
  from: { x: number; y: number; c: number; spin: Spin; vx: number; vy: number; inside: boolean };
  /** Where the hand wants it. */
  hand?: { x: number; y: number };
};

/** Draws the papers. It is only made once the first one moves. */
function painter() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const [spin, at, view, mixed, rough, ball] = ["spin", "at", "view", "mixed", "rough", "ball"].map((name) => gl.getUniformLocation(program, name));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);

  const uv = new Float32Array(COUNT * 2);
  const faces: number[] = [];
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const n = j * NX + i;
      uv.set([i / (NX - 1), j / (NY - 1)], n * 2);
      if (i === NX - 1 || j === NY - 1) continue;
      // Every other square is cut the other way, or the folds all lean to one side.
      if ((i + j) % 2) faces.push(n, n + NX, n + 1, n + 1, n + NX, n + NX + 1);
      else faces.push(n, n + NX, n + NX + 1, n, n + NX + 1, n + 1);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0);
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  const films = BALLS.map((_, which) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, filmsOf(which)!, gl.STATIC_DRAW);
    return buffer;
  });
  const prints = new Map<string, { from: HTMLCanvasElement; texture: WebGLTexture }>();

  return {
    draw(layer: HTMLCanvasElement, items: Item[], pages: Map<string, HTMLCanvasElement>, wide: number, tall: number, place: (i: Item) => [number, number]) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const [w, h] = [Math.round(wide * dpr), Math.round(tall * dpr)];
      const pen = layer.getContext("2d")!;
      if (layer.width !== w || layer.height !== h) [layer.width, layer.height] = [w, h];
      pen.clearRect(0, 0, w, h);
      if (!items.length) return;
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(view!, wide, tall);
      for (const item of items) {
        const from = pages.get(item.id);
        if (!from || item.size < 0.01) continue;
        let print = prints.get(item.id);
        if (print?.from !== from) {
          if (print) gl.deleteTexture(print.texture);
          print = { from, texture: gl.createTexture() };
          prints.set(item.id, print);
          gl.bindTexture(gl.TEXTURE_2D, print.texture);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
        }
        gl.bindTexture(gl.TEXTURE_2D, print.texture);
        const f = clamp(item.c, 0, 1) * (FRAMES - 1);
        const i = Math.min(FRAMES - 2, Math.floor(f));
        gl.bindBuffer(gl.ARRAY_BUFFER, films[item.which]!);
        for (let k = 0; k < 4; k++) gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, (i + (k >> 1)) * COUNT * 24 + (k % 2) * 12);
        const [x, y] = place(item);
        gl.uniform1f(mixed!, f - i);
        gl.uniform1f(rough!, smooth(clamp(item.c * 2.4, 0, 1)));
        gl.uniform1f(ball!, smooth(clamp((item.c - 0.7) / 0.3, 0, 1)));
        gl.uniform4f(at!, x + ROOM, y + ROOM, item.z, item.size);
        gl.uniformMatrix3fv(spin!, false, turned(item.spin));
        gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      }
      pen.drawImage(canvas, 0, 0);
    },
    stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

function turned([x, y, z]: Spin) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
}

/** Prints a page: white paper with small round corners, and the drawing on it. */
async function print(sheet: HTMLElement): Promise<HTMLCanvasElement> {
  const page = document.createElement("canvas");
  const zoom = 4;
  [page.width, page.height] = [W * zoom, H * zoom];
  const pen = page.getContext("2d")!;
  pen.scale(zoom, zoom);
  pen.fillStyle = "#fff";
  pen.beginPath();
  pen.roundRect(0, 0, W, H, 3);
  pen.fill();
  const art = sheet.querySelector("svg");
  if (!art) return page;
  const copy = art.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(W * zoom));
  copy.setAttribute("height", String(H * zoom));
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  try {
    await image.decode();
    pen.globalCompositeOperation = "source-atop";
    pen.drawImage(image, 0, 0, W, H);
  } catch {
    // Then it stays a blank page.
  }
  return page;
}

/** The basket: its rim, its foot, and the wires in between, in a box of 128 by 150. */
const RIM = { x: 64, y: 17, rx: 59, ry: 12.5 };
const FOOT = { x: 64, y: 137, rx: 44, ry: 8.5 };
const WIRES = 24;
const RINGS = [0.16, 0.33, 0.5, 0.67, 0.84];
const n1 = (v: number) => v.toFixed(1);
function wires(front: boolean) {
  const up = Array.from({ length: WIRES }, (_, i) => {
    const a = ((i + 0.5) / WIRES) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    if (s > 0 !== front) return "";
    return `M${n1(RIM.x + RIM.rx * c)} ${n1(RIM.y + RIM.ry * s)}L${n1(FOOT.x + FOOT.rx * c)} ${n1(FOOT.y + FOOT.ry * s)}`;
  }).join("");
  const round = RINGS.map((k) => {
    const [y, rx, ry] = [lerp(RIM.y, FOOT.y, k), lerp(RIM.rx, FOOT.rx, k), lerp(RIM.ry, FOOT.ry, k)];
    return `M${n1(RIM.x - rx)} ${n1(y)}A${n1(rx)} ${n1(ry)} 0 0 ${front ? 0 : 1} ${n1(RIM.x + rx)} ${n1(y)}`;
  }).join("");
  return up + round;
}
const [BACK, FRONT] = [wires(false), wires(true)];
const half = ({ x, y, rx, ry }: typeof RIM, front: boolean) => `M${x - rx} ${y}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${x + rx} ${y}`;

/**
 * Sheets of paper over a wire basket. Press one and it crumples up, flies over the rim and drops in from the top. You
 * can also drag it there or throw it. Press the basket and the last one comes back out, without a crease.
 */
export function PaperBin({ files, binned, onBinnedChange, names = false, color = "#6c70f1", hint = "Press a paper to throw it away", peek = false, className }: PaperBinProps) {
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  /** The papers in the basket, and the papers everywhere else. */
  const layers = React.useRef<(HTMLCanvasElement | null)[]>([]);
  const bin = React.useRef<HTMLButtonElement>(null);
  const baskets = React.useRef<(SVGSVGElement | null)[]>([]);
  const hand = React.useRef<HTMLSpanElement>(null);
  const sheets = React.useRef(new Map<string, HTMLElement>());
  const pages = React.useRef(new Map<string, HTMLCanvasElement>());
  const items = React.useRef(new Map<string, Item>());
  const paint = React.useRef<ReturnType<typeof painter>>(undefined);
  const frame = React.useRef(0);
  const last = React.useRef(0);
  /** How the basket leans and how far it is pressed down, with the speed of both. */
  const lean = React.useRef({ a: 0, va: 0, s: 0, vs: 0, to: 0 });
  const grip = React.useRef<{ id: string; dx: number; dy: number; x0: number; y0: number; moved: boolean; vx: number; vy: number; at: number; x: number; y: number } | null>(null);
  const thrown = React.useRef(0);
  const [first] = React.useState(binned);
  const [knows, setKnows] = React.useState(false);
  /** Somebody points at a sheet, and somebody has thrown one. */
  const [over, setOver] = React.useState(false);
  const [did, setDid] = React.useState(false);
  const seen = useInView(root, { amount: 0.5 });
  const near = useInView(root, { margin: "200px 0px", once: true });

  /** Pixels on the screen may be scaled. These are pixels as it was laid out. */
  const local = (cx: number, cy: number): [number, number] => {
    const el = root.current!;
    const box = el.getBoundingClientRect();
    const zoom = box.width / el.offsetWidth || 1;
    return [(cx - box.left) / zoom, (cy - box.top) / zoom];
  };
  const middle = (el: HTMLElement): { x: number; y: number } => {
    const b = el.getBoundingClientRect();
    const [x, y] = local(b.left + b.width / 2, b.top + b.height / 2);
    return { x, y };
  };
  const basket = () => {
    const el = bin.current!;
    const { x, y } = middle(el);
    const big = el.offsetWidth / 128;
    const top = y - el.offsetHeight / 2;
    return { x, rim: top + RIM.y * big, floor: top + (FOOT.y + 1) * big, wide: (RIM.rx - 3) * big, narrow: (FOOT.rx - 2) * big };
  };
  const show = (id: string, on: boolean) => {
    const el = sheets.current.get(id);
    if (el) el.style.visibility = on ? "visible" : "hidden";
  };

  /** Picks a sheet up from the desk. From now on it is drawn, and the one on the desk is hidden. */
  const take = (id: string): Item | null => {
    const el = sheets.current.get(id);
    if (!el) return null;
    const here = items.current.get(id);
    if (here) return here;
    const at = middle(el);
    const item: Item = { id, which: thrown.current++ % BALLS.length, mode: "held", ...at, z: 160, vx: 0, vy: 0, c: 0, size: 1, spin: [0, 0, 0], turning: [0, 0, 0], inside: false, flight: 1, over: 0, t: 0, wait: 0, from: { ...at, c: 0, spin: [0, 0, 0], vx: 0, vy: 0, inside: false } };
    items.current.set(id, item);
    return item;
  };
  const go = (item: Item, mode: Item["mode"], wait = 0) => {
    item.mode = mode;
    item.t = 0;
    item.wait = wait;
    item.hand = undefined;
    item.from = { x: item.x, y: item.y, c: item.c, spin: [...item.spin], vx: item.vx, vy: item.vy, inside: item.inside };
    if (mode === "push") {
      const way = Math.sign(basket().x - item.x) || 1;
      item.over = (((thrown.current * 37) % 5) - 2) * 7;
      const quick = 0.8 + (thrown.current % 3) * 0.25;
      item.turning = [-5.5 * quick, 3.5 * way, 4.5 * way * quick];
    }
    wake();
  };
  const ready = () => {
    if (paint.current === undefined) paint.current = painter();
  };
  const wake = () => {
    if (!root.current) return;
    ready();
    if (frame.current) return;
    last.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  };

  /**
   * The speed that takes a ball from here up over the rim. The air slows it down on the way across, so it is over
   * the middle before it comes down, and it always goes in through the top.
   */
  const aim = (x: number, y: number, over: number, b: ReturnType<typeof basket>) => {
    const top = Math.max(-ROOM + 26, Math.min(y - 30, b.rim - 92));
    const vy = -Math.sqrt(2 * PULL * Math.max(1, y - top));
    const time = -vy / PULL + Math.sqrt((2 * Math.max(1, b.rim - top)) / PULL);
    return { vy, vx: ((b.x + over - x) / time) * (DRAG / (1 - Math.exp(-DRAG))), time };
  };

  const step = (dt: number) => {
    const b = basket();
    const l = lean.current;
    let awake = false;
    for (const item of [...items.current.values()]) {
      if (item.wait > 0) {
        item.wait -= dt;
        awake = true;
        continue;
      }
      item.t += dt;
      const { t, from } = item;
      if (item.mode === "held" && item.hand) {
        // The closer to the basket, the more it crumples in your hand.
        const far = Math.hypot(item.hand.x - b.x, item.hand.y - b.rim);
        const c = 0.9 * smooth(clamp(1 - (far - 34) / 84, 0, 1));
        const pull = 1 - Math.exp(-dt * 26);
        const [x, y] = [item.x, item.y];
        item.x += (item.hand.x - x) * pull;
        item.y += (item.hand.y - y) * pull;
        item.vx = lerp(item.vx, (item.x - x) / dt, 0.3);
        item.vy = lerp(item.vy, (item.y - y) / dt, 0.3);
        item.c += (c - item.c) * (1 - Math.exp(-dt * 14));
        item.size += (1.05 - item.size) * pull;
        const swing = 1 - Math.exp(-dt * 12);
        item.spin[2] += (clamp(item.vx * 0.00022, -0.2, 0.2) - item.spin[2]) * swing;
        item.spin[1] += (clamp(item.vx * 0.0005, -0.5, 0.5) - item.spin[1]) * swing;
        item.spin[0] += (clamp(-item.vy * 0.0005, -0.5, 0.5) - item.spin[0]) * swing;
        l.to = c > 0.25 ? clamp((item.x - b.x) * 0.0012, -0.07, 0.07) : 0;
        awake = true;
      } else if (item.mode === "push") {
        // The hand squeezes it first, and then gives it a push.
        const squeeze = from.c > 0.4 || from.vx ** 2 + from.vy ** 2 > 90000 ? 0 : 0.2;
        const k = smooth(clamp((t - squeeze) / 0.11, 0, 1));
        const wanted = aim(item.x, item.y, item.over, b);
        item.vx = lerp(from.vx * (squeeze ? 0 : 1), wanted.vx, k);
        item.vy = lerp(squeeze ? 34 : from.vy, wanted.vy, k);
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        roll(item, dt * k);
        crush(item, dt);
        if (k >= 1) {
          item.vy = wanted.vy;
          item.flight = wanted.time;
          item.from.x = item.x;
          item.t = 0;
          item.mode = "air";
        }
        awake = true;
      } else if (item.mode === "air") {
        item.x = lerp(from.x, b.x + item.over, (1 - Math.exp((-DRAG * t) / item.flight)) / (1 - Math.exp(-DRAG)));
        item.y += item.vy * dt + (PULL * dt * dt) / 2;
        item.vy += PULL * dt;
        roll(item, dt);
        crush(item, dt);
        // Its foot reaches the front of the rim: from here on it is behind the wires.
        if (item.vy > 0 && item.y > b.rim - 10) {
          item.mode = "bin";
          item.inside = true;
          item.vx = item.over * 2;
          item.z = -40 + ((thrown.current * 37 + item.id.length * 13) % 5) * 13;
          l.va += item.over * 0.03;
        }
        awake = true;
      } else if (item.mode === "back") {
        const home = sheets.current.get(item.id);
        if (!home) {
          items.current.delete(item.id);
          continue;
        }
        const to = middle(home);
        const out = from.inside;
        const long = reduced ? 0.01 : out ? 0.95 : 0.42;
        const k = clamp(t / long, 0, 1);
        const e = out ? smooth(k) : 1 - (1 - k) ** 3;
        if (out) {
          // Straight up through the opening, and only then over to its place.
          const top = Math.min(b.rim - 74, from.y);
          const rise = 1 - (1 - clamp(k / 0.42, 0, 1)) ** 3;
          const across = smooth(clamp((k - 0.3) / 0.7, 0, 1));
          item.x = lerp(lerp(from.x, b.x, rise), to.x, across);
          item.y = lerp(lerp(from.y, top, rise), to.y, across);
          item.inside &&= item.y > b.rim - 10;
        } else {
          item.x = lerp(from.x, to.x, e);
          item.y = lerp(from.y, to.y, e);
        }
        if (!item.inside) item.z = 160;
        const open = out ? smooth(clamp((k - 0.34) / 0.6, 0, 1)) : e;
        item.c = from.c * (1 - open);
        item.size = lerp(item.size, 1, open);
        // It turns on to the nearest way up, so it never spins back.
        item.spin = from.spin.map((a) => lerp(a, Math.round(a / 6.28318) * 6.28318, out ? smooth(clamp(k / 0.9, 0, 1)) : e)) as Spin;
        if (k >= 1) {
          items.current.delete(item.id);
          show(item.id, true);
        }
        awake = true;
      } else if (item.mode === "gone") {
        const k = clamp(t / 0.3, 0, 1);
        item.size = 1 - k * k;
        item.x = lerp(from.x, b.x, k * 0.5);
        item.y = lerp(from.y, b.floor - 6, k * k);
        item.spin[2] += dt * 3;
        if (k >= 1) items.current.delete(item.id);
        awake = true;
      }
    }
    if (settle(dt, b)) awake = true;

    // The basket is heavy at the foot. It leans, and comes back.
    l.va += (-(l.a - l.to) * 320 - l.va * 15) * dt;
    l.a += l.va * dt;
    l.vs += (-l.s * 620 - l.vs * 24) * dt;
    l.s += l.vs * dt;
    if (Math.abs(l.va) + Math.abs(l.a - l.to) * 10 + Math.abs(l.vs) + Math.abs(l.s) * 10 > 0.004) awake = true;
    else if (!awake) [l.a, l.s] = [l.to, 0];
    return awake;
  };
  const roll = (item: Item, dt: number) => item.turning.forEach((v, i) => (item.spin[i]! += v * dt));
  const crush = (item: Item, dt: number) => (item.c = Math.min(1, item.c + dt / 0.42));

  /** Balls in the basket: they fall, push each other aside, and come to rest. */
  const settle = (dt: number, b: ReturnType<typeof basket>) => {
    const balls = [...items.current.values()].filter((i) => i.mode === "bin" && i.wait <= 0);
    if (!balls.length) return false;
    const r = R * 0.86;
    const was = balls.map((i) => [i.x, i.y] as const);
    const fast = balls.map((i) => i.vy);
    for (const i of balls) {
      i.vy += PULL * dt;
      i.x += i.vx * dt;
      i.y += i.vy * dt;
      crush(i, dt);
    }
    const tall = b.floor - b.rim;
    const slope = (b.wide - b.narrow) / tall;
    for (let round = 0; round < 8; round++) {
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const [p, q] = [balls[i]!, balls[j]!];
          let [dx, dy] = [q.x - p.x, q.y - p.y];
          let far = Math.hypot(dx, dy);
          if (far >= r * 1.86) continue;
          if (far < 0.01) [dx, dy, far] = [0.6, 0.8, 1];
          const by = ((r * 1.86 - far) / far) * 0.5;
          p.x -= dx * by;
          p.y -= dy * by;
          q.x += dx * by;
          q.y += dy * by;
        }
      for (const i of balls) {
        i.y = Math.min(i.y, b.floor - r);
        const room = b.narrow + slope * clamp(b.floor - i.y, 0, tall) - r;
        i.x = clamp(i.x, b.x - room, b.x + room);
      }
    }
    let moving = false;
    balls.forEach((i, n) => {
      const [x, y] = was[n]!;
      [i.vx, i.vy] = [clamp(((i.x - x) / dt) * 0.93, -260, 260), clamp((i.y - y) / dt, -260, 1600)];
      // Paper does not bounce much, and it takes the basket along a little.
      const hit = fast[n]! - i.vy;
      if (hit > 260) {
        lean.current.vs += Math.min(1.1, hit * 0.0011);
        lean.current.va += clamp((i.x - b.x) * hit * 0.0000085, -0.6, 0.6);
        i.vy = -hit * 0.13;
      }
      i.turning = [i.turning[0] * 0.86, i.turning[1] * 0.86, i.vx / r];
      roll(i, dt);
      if (Math.hypot(i.vx, i.vy) > 9 || i.c < 1 || Math.abs(i.turning[0]) > 0.05) moving = true;
      else [i.vx, i.vy] = [0, 0];
    });
    return moving;
  };

  const draw = () => {
    const el = root.current;
    if (!el) return;
    const { a, s } = lean.current;
    for (const svg of baskets.current) if (svg) svg.style.transform = `rotate(${a.toFixed(4)}rad) scale(${(1 + s * 0.5).toFixed(4)}, ${(1 - s).toFixed(4)})`;
    const b = basket();
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const lying = (i: Item): [number, number] => {
      if (i.mode !== "bin" && i.mode !== "gone") return [i.x, i.y];
      // What lies in the basket leans along with it.
      const [dx, dy] = [i.x - b.x, (i.y - b.floor) * (1 - s)];
      return [b.x + dx * cos - dy * sin, b.floor + dx * sin + dy * cos];
    };
    const all = [...items.current.values()];
    [true, false].forEach((inside, n) => {
      const layer = layers.current[n];
      if (layer) paint.current?.draw(layer, all.filter((i) => i.inside === inside), pages.current, el.offsetWidth + ROOM * 2, el.offsetHeight + ROOM * 2, lying);
    });
  };

  const tick = (now: number) => {
    frame.current = 0;
    const long = Math.min(0.05, (now - last.current) / 1000);
    let awake = true;
    // Too short to tell apart from nothing: it is added to the next frame.
    if (long > 0.002) {
      last.current = now;
      // A slow frame is cut in equal small steps, so nothing jumps through the floor.
      const steps = Math.ceil(long * 120);
      for (let i = 0; i < steps; i++) awake = step(long / steps);
    }
    draw();
    if (awake) frame.current = requestAnimationFrame(tick);
  };

  /** Throws a file from wherever it is now. */
  const toss = (id: string, wait = 0) => {
    const item = take(id);
    if (!item || item.mode === "push" || item.mode === "air" || item.mode === "bin") return;
    if (reduced) {
      const b = basket();
      Object.assign(item, { mode: "bin", inside: true, c: 1, x: b.x + ((thrown.current * 31) % 40) - 20, y: b.floor - 60, vx: 0, vy: 0, z: 0 });
      // Without the way there, it is simply in the bin.
      wake();
      for (let i = 0; i < 90; i++) settle(1 / 60, b);
    } else go(item, "push", wait);
    draw();
    show(id, false);
  };
  const recall = (item: Item, wait = 0) => go(item, "back", wait);

  // The list decides what is in the bin. Everything that differs is thrown, taken out, or emptied.
  const listed = files.map((f) => f.id).join("|");
  const inside = binned.join("|");
  React.useEffect(() => {
    showing.current = false;
    let late = 0;
    for (const id of binned) {
      const item = items.current.get(id);
      if (item && item.mode !== "back" && item.mode !== "held") continue;
      if (fresh.current) {
        // It was in there from the start.
        const b = basket();
        const old = take(id);
        if (old) Object.assign(old, { mode: "bin", inside: true, c: 1, x: b.x + ((late * 29) % 50) - 25, y: b.floor - 24 - late * 22, z: -40 + (late % 5) * 13, spin: [late, late * 2, late * 3] });
        late++;
        continue;
      }
      toss(id, late++ * 0.13);
    }
    if (fresh.current && late) wake();
    fresh.current = false;
    const known = new Set(files.map((f) => f.id));
    // The top one goes first, and the next one waits until it is out of the way.
    let next = 0;
    for (const item of [...items.current.values()].sort((a, b) => a.y - b.y)) {
      if (binned.includes(item.id) || item.mode === "back" || item.mode === "gone" || grip.current?.id === item.id) continue;
      if (known.has(item.id)) recall(item, item.inside && !reduced ? next++ * 0.16 : 0);
      else {
        if (!next) lean.current.vs += 1.5;
        go(item, "gone", reduced ? 0 : next++ * 0.045);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inside, listed]);
  const fresh = React.useRef(true);

  // Pages are printed and the crumpling is worked out before anybody needs it, a little at a time.
  React.useEffect(() => {
    if (!near) return;
    let wanted = true;
    for (const [id, el] of sheets.current)
      if (!pages.current.has(id))
        void print(el).then((page) => {
          if (!wanted) return;
          pages.current.set(id, page);
          if (items.current.has(id)) wake();
        });
    let timer = 0;
    const work = () => {
      const until = performance.now() + 5;
      // With that done the first throw has nothing left to set up.
      if (BALLS.every((_, i) => filmsOf(i, until))) return ready();
      timer = window.setTimeout(work, 12);
    };
    timer = window.setTimeout(work, 150);
    return () => {
      wanted = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, listed]);

  React.useEffect(() => {
    let size = "";
    const watch = new ResizeObserver(() => {
      const el = root.current;
      if (!el) return;
      const now = `${el.offsetWidth} ${el.offsetHeight}`;
      if (size && size !== now) {
        // Another width: what lies in the basket goes where the basket went.
        const b = basket();
        for (const i of items.current.values()) if (i.mode === "bin") [i.x, i.y] = [b.x + clamp(i.x - b.x, -b.narrow + R, b.narrow - R), Math.min(i.y, b.floor - R)];
        if (items.current.size) wake();
      }
      size = now;
    });
    if (root.current) watch.observe(root.current);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      paint.current?.stop();
      paint.current = undefined;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drop = (id: string) => {
    if (binned.includes(id)) return onBinnedChange(binned.filter((b) => b !== id));
    setDid(true);
    toss(id);
    onBinnedChange([...binned, id]);
  };

  /* ---- A hand shows how it works, until somebody touches the piece. ---- */
  const showing = React.useRef(false);
  const plays = peek && !knows && !over && seen && !binned.length;
  React.useEffect(() => {
    const target = files[1]?.id ?? files[0]?.id;
    const point = hand.current;
    const all = items.current;
    if (!plays || !target) return;
    const timers: number[] = [];
    const later = (ms: number, then: () => void) => timers.push(window.setTimeout(then, ms));
    // It rests on the paper all the time. Every now and then it presses.
    const rest = () => {
      const el = sheets.current.get(target);
      if (!el || !point) return;
      const { x, y } = middle(el);
      point.style.translate = `${x.toFixed(1)}px ${(y + 14).toFixed(1)}px`;
      point.dataset.on = "true";
    };
    const play = () => {
      if (!point) return;
      rest();
      showing.current = true;
      later(500, () => (point.dataset.on = "press"));
      later(660, () => {
        point.dataset.on = "true";
        toss(target);
      });
      later(3000, () => {
        const item = all.get(target);
        if (item) recall(item);
      });
      later(6600, play);
    };
    later(350, rest);
    if (!reduced) later(1300, play);
    return () => {
      timers.forEach(clearTimeout);
      if (point) point.dataset.on = "false";
      const item = all.get(target);
      if (showing.current && item && item.mode !== "back") recall(item);
      showing.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plays, reduced]);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>, id: string) => {
    skip.current = false;
    if (e.button || binned.includes(id) || items.current.has(id)) return;
    const el = sheets.current.get(id)!;
    const [x, y] = local(e.clientX, e.clientY);
    const at = middle(el);
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { id, dx: at.x - x, dy: at.y - y, x0: x, y0: y, moved: false, vx: 0, vy: 0, at: e.timeStamp, x, y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    const [x, y] = local(e.clientX, e.clientY);
    const dt = Math.max(6, e.timeStamp - g.at) / 1000;
    [g.vx, g.vy] = [lerp(g.vx, (x - g.x) / dt, 0.5), lerp(g.vy, (y - g.y) / dt, 0.5)];
    [g.x, g.y, g.at] = [x, y, e.timeStamp];
    if (!g.moved) {
      if (Math.hypot(x - g.x0, y - g.y0) < 5) return;
      g.moved = true;
      if (!take(g.id)) return;
      draw();
      show(g.id, false);
    }
    const item = items.current.get(g.id);
    if (!item) return;
    // The ball ends up right under your finger.
    const hold = 1 - item.c;
    item.hand = { x: x + g.dx * hold, y: y + g.dy * hold };
    wake();
  };
  const onPointerUp = (e: React.PointerEvent, cancelled = false) => {
    const g = grip.current;
    grip.current = null;
    if (!g?.moved) return;
    const item = items.current.get(g.id);
    lean.current.to = 0;
    if (!item) return;
    // This was not a press.
    skip.current = true;
    const b = basket();
    const still = e.timeStamp - g.at > 90;
    const [vx, vy] = still ? [0, 0] : [g.vx, g.vy];
    const far = Math.hypot(b.x - item.x, b.rim - item.y) || 1;
    // Close to the basket, or thrown at it.
    const toward = (vx * (b.x - item.x) + vy * (b.rim - 60 - item.y)) / far;
    const { x: hx, y: hy } = item.hand ?? item;
    const above = Math.abs(hx - b.x) < 78 && hy > b.rim - 90;
    if (!cancelled && (above || item.c > 0.4 || toward > 300)) {
      [item.vx, item.vy] = [clamp(vx, -1500, 1500), clamp(vy, -1500, 1500)];
      toss(g.id);
      setDid(true);
      onBinnedChange([...binned, g.id]);
    } else recall(item);
  };
  const skip = React.useRef(false);

  const top = files.find((f) => f.id === binned.at(-1));

  return (
    <div
      ref={root}
      data-slot="paper-bin"
      onPointerDownCapture={() => setKnows(true)}
      onFocusCapture={() => setKnows(true)}
      className={cn("relative isolate w-full max-w-md select-none", className)}
    >
      <div className="flex flex-col items-center">
        <ul className="m-0 flex list-none flex-wrap justify-center gap-5 p-0">
          {files.map((file) => {
            const away = binned.includes(file.id);
            return (
              <li key={file.id} style={{ width: W }}>
                <button
                  type="button"
                  aria-label={away ? `Take ${file.name} out of the bin` : `Throw ${file.name} away`}
                  onClick={(e) => (e.detail && skip.current ? undefined : drop(file.id))}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)}
                  onPointerLeave={() => setOver(false)}
                  onPointerDown={(e) => onPointerDown(e, file.id)}
                  onPointerMove={onPointerMove}
                  onPointerUp={(e) => onPointerUp(e)}
                  onPointerCancel={(e) => onPointerUp(e, true)}
                  className="group/file relative block cursor-pointer touch-pan-y rounded-[5px] border-0 bg-transparent p-0 text-fg outline-none [-webkit-tap-highlight-color:transparent]"
                >
                  {/* Its place stays free as long as it can come back. */}
                  <span aria-hidden="true" className={cn("absolute inset-0 grid place-items-center rounded-[5px] bg-accent text-muted-foreground transition-[opacity,color] duration-300 group-hover/file:text-fg group-focus-visible/file:bg-line-strong", !away && "opacity-0")}>
                    <ArrowUUpLeftIcon weight="bold" className="size-4" />
                  </span>
                  <span
                    ref={(el) => {
                      if (el) sheets.current.set(file.id, el);
                      return () => void sheets.current.delete(file.id);
                    }}
                    style={{ width: W, height: H, visibility: first.includes(file.id) ? "hidden" : undefined }}
                    className={cn(PAPER, "relative block overflow-hidden rounded-[3px] bg-white transition-[translate] duration-200 ease-out group-hover/file:-translate-y-1.5 group-focus-visible/file:-translate-y-1.5 motion-reduce:transition-none [&>svg]:block [&>svg]:size-full")}
                  >
                    {file.art}
                  </span>
                  {/* What a press does. On a phone there is nothing to point with, so there it is always on. */}
                  {away ? null : (
                    <span aria-hidden="true" style={{ backgroundColor: color }} className="absolute -top-3.5 -right-2.5 grid size-7 scale-50 place-items-center rounded-full text-white opacity-0 transition-[scale,opacity] duration-200 ease-out group-hover/file:scale-100 group-hover/file:opacity-100 group-focus-visible/file:scale-100 group-focus-visible/file:opacity-100 motion-reduce:transition-none [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100">
                      <TrashIcon weight="fill" className="size-4" />
                    </span>
                  )}
                </button>
                {names ? <p className={cn("m-0 mt-2.5 truncate text-center text-[13px] leading-tight transition-colors duration-300", away ? "text-muted-foreground" : "text-body")}>{file.name}</p> : null}
              </li>
            );
          })}
        </ul>

        {/* Its place stays, so the basket does not move when it goes. */}
        <p aria-hidden={did || !hint} className={cn("m-0 mt-4 mb-5 h-5 text-center text-sm leading-5 text-body transition-opacity duration-300", (did || !hint) && "opacity-0")}>{hint}</p>

        <button
          ref={bin}
          type="button"
          disabled={!binned.length}
          aria-label={top ? `Take ${top.name} out of the bin` : "The bin is empty"}
          onClick={() => onBinnedChange(binned.slice(0, -1))}
          style={{ color }}
          className="group/bin relative h-[150px] w-32 shrink-0 cursor-pointer border-0 bg-transparent p-0 outline-none [-webkit-tap-highlight-color:transparent] disabled:cursor-default"
        >
          <span aria-hidden="true" className="absolute inset-x-3 -bottom-1 h-5 rounded-[50%] bg-[#14142b]/20 blur-[7px] dark:bg-black/60" />
          <svg ref={(el) => void (baskets.current[0] = el)} viewBox="0 0 128 150" fill="none" stroke="currentColor" aria-hidden="true" className="absolute inset-0 size-full origin-[50%_94%] overflow-visible">
            <ellipse cx={FOOT.x} cy={FOOT.y} rx={FOOT.rx} ry={FOOT.ry} fill="color-mix(in oklab, currentColor 42%, var(--tray, #f4f4f6))" stroke="none" />
            <path d={BACK} strokeWidth="1" className="[stroke:color-mix(in_oklab,currentColor_46%,var(--tray,#f4f4f6))]" />
            <path d={half(RIM, false)} strokeWidth="4" className="[stroke:color-mix(in_oklab,currentColor_78%,#14142b)]" />
          </svg>
          {/* The near side lies over the papers: they are drawn between the two. */}
          <svg ref={(el) => void (baskets.current[1] = el)} viewBox="0 0 128 150" fill="none" stroke="currentColor" aria-hidden="true" className="absolute inset-0 z-20 size-full origin-[50%_94%] overflow-visible">
            <path d={FRONT} strokeWidth="1.2" />
            <path d={half(FOOT, true)} strokeWidth="5" strokeLinecap="round" />
            <path d={half({ ...FOOT, y: FOOT.y - 1.2 }, true)} strokeWidth="1" stroke="#fff" strokeOpacity=".45" strokeLinecap="round" />
            <path d={half(RIM, true)} strokeWidth="5.5" strokeLinecap="round" />
            <path d={half({ ...RIM, y: RIM.y - 1.4 }, true)} strokeWidth="1.2" stroke="#fff" strokeOpacity=".6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {[0, 1].map((n) => (
        <canvas
          key={n}
          ref={(el) => void (layers.current[n] = el)}
          aria-hidden="true"
          style={{ inset: -ROOM, width: `calc(100% + ${ROOM * 2}px)`, height: `calc(100% + ${ROOM * 2}px)` }}
          className={cn(PAPER, "pointer-events-none absolute", n ? "z-30" : "z-10")}
        />
      ))}

      <span ref={hand} data-on="false" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-40 opacity-0 transition-[opacity,scale] duration-200 data-[on=press]:scale-85 data-[on=press]:opacity-100 data-[on=true]:opacity-100">
        <HandPointingIcon weight="fill" className="-ml-2.5 size-7 text-fg [filter:drop-shadow(0_0_1.5px_var(--bg))_drop-shadow(0_3px_5px_rgb(20_20_40/.3))]" />
      </span>

      <p role="status" className="sr-only">
        {top ? `${top.name} is in the bin. ${binned.length} in all.` : "The bin is empty."}
      </p>
    </div>
  );
}

/** The shadow is the same on the desk and in the air, so you never see the sheet change over. */
const PAPER = "[filter:drop-shadow(0_1px_1px_rgb(24_24_40/.09))_drop-shadow(0_5px_7px_rgb(24_24_40/.11))] dark:[filter:brightness(.9)_drop-shadow(0_1px_1px_rgb(0_0_0/.35))_drop-shadow(0_6px_9px_rgb(0_0_0/.4))]";
