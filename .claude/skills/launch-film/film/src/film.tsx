"use client";

/*
 * The page of the makeui launch film: everything that is not one of the 3D worlds, made of real pieces.
 * `node film.mjs stage` copies it to src/app/film/, because only there can it use them. Change it here, not there.
 * Everything on screen is a function of `t` in seconds. When things happen is in cuts.js.
 * The logo is not drawn here: its picture for every frame comes from out/tiles (see tile.js).
 */
import * as React from "react";
import { flushSync } from "react-dom";

import InboxScreen from "@/components/demos/inbox-triage";
import BoardScreen from "@/components/demos/kanban-board";
import MarketScreen from "@/components/demos/market-terminal";
import MetricsScreen from "@/components/demos/metrics-dashboard";
import MonthScreen from "@/components/demos/month-calendar";
import ShopScreen from "@/components/demos/product-listing";
import { LiveTile, type Tile } from "@/components/landing/live-tile";
import { cn } from "@/lib/utils";

import { aside, B, BIN, clamp, CUTS, cutAt, FPS, LENGTH, NAME_AT, out, pose, SNIP, spring, YOURS, yoursAt } from "./cuts";
import { FRAGMENT, VERTEX } from "./muse";

/** The number of pieces in the library. */
const COUNT = 296;
const [INK, WHITE, PAPER, VIOLET, NIGHT] = ["#17171b", "#ffffff", "#f6f4ef", "#6c70f1", "#0e0e13"];
const SHARP = 2560 / 1920;
/** The tile in pixels, and the picture it is in. Both as big as in the 3D worlds. */
const SIZE = 270;
const ROOM = 660;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const Tiles = React.memo(LiveTile);
const calm = (screen: unknown) => React.memo(screen as () => React.ReactNode);
const [Market, Metrics, Board, Month, Shop, Inbox] = [calm(MarketScreen), calm(MetricsScreen), calm(BoardScreen), calm(MonthScreen), calm(ShopScreen), calm(InboxScreen)];

interface Scene {
  ground: string;
  words?: [string, string];
  ink?: string;
  Back?: (props: { u: number }) => React.ReactNode;
}

/** A real screen that fills the picture, a little turned, and slowly comes closer. It is as high as it wants to be. */
function Whole({ u, dark, children, zoom = 2.1, turn = "rotateX(16deg) rotateY(-14deg) rotateZ(5deg)", soft = 0 }: { u: number; dark?: boolean; children: React.ReactNode; zoom?: number; turn?: string; soft?: number }) {
  return (
    <div className="absolute inset-0 [perspective:2400px]" style={{ filter: soft ? `blur(${soft}px)` : undefined }}>
      <div className={cn("absolute top-1/2 left-1/2 bg-ground text-fg", dark ? "dark" : "light")} style={{ width: 2560 / zoom, zoom, transform: `translate(-50%, -50%) scale(${1.14 - 0.09 * out(u / 0.45) + u * 0.03}) ${turn}` }}>
        {children}
      </div>
    </div>
  );
}

/** The pieces in the ring around the number. `room` is how wide a piece is drawn. */
const PIECES: Tile[] = [
  { slug: "paper-bin", ground: "lilac", room: 440 }, { slug: "voice-orb", ground: "night", room: 300 }, { slug: "calendar", ground: "peach", room: 300 }, { slug: "muse-trail", ground: "mint", room: 300 },
  { slug: "wallet-stack", ground: "sky" }, { slug: "tool-call", ground: "night", room: 380 }, { slug: "ticket-tear", ground: "sand", room: 440 }, { slug: "control-center", ground: "lilac", room: 340 },
  { slug: "activity-rings", room: 380 }, { slug: "world-toggle", ground: "peach", room: 500 }, { slug: "cut-paste", ground: "sky", room: 460 }, { slug: "now-playing", ground: "mint" },
];

/** The library as a ring that turns around the logo. In front it is big and low, at the back small and high, so the words have room. */
function Ring({ u }: { u: number }) {
  const spin = 0.26 - 2.5 * (1 - out(u / 1.05)) + u * 0.22;
  const cards = PIECES.map((tile, i) => {
    const a = (i / PIECES.length) * Math.PI * 2 + spin;
    const [side, near] = [Math.sin(a), Math.cos(a)];
    const big = 1500 / (1500 - near * 760);
    const x = side * 880 * Math.sqrt(big);
    const y = Math.sign(near) * Math.abs(near) ** 0.8 * (near > 0 ? 440 : 405);
    return (
      <div key={tile.slug} className="absolute top-1/2 left-1/2 h-90 w-120" style={{ zIndex: Math.round(near * 100) + 100, transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${big * 0.62}) perspective(1300px) rotateY(${side * -30}deg)` }}>
        <Tiles {...tile} className="[&_button[aria-label^=Copy]]:hidden" />
      </div>
    );
  });
  return <div className="absolute inset-0 isolate">{cards}</div>;
}

/* ---------- the dancers ---------- */

/** Draws one muse. It is the one from the piece "muse-trail": `stage` takes its code out of that file. */
function painter() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 640;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })!;
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`The muse cannot be drawn: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(at("steps"), 96);
  gl.uniform1i(at("zero"), 0);
  return (pen: CanvasRenderingContext2D, x: number, y: number, size: number, fur: string, pose: Record<string, number>) => {
    const s = Math.round(size * SHARP);
    gl.viewport(0, 0, s, s);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at("size"), s, s);
    gl.uniform2f(at("look"), 0, 0);
    gl.uniform3f(at("fur"), ...([1, 3, 5].map((i) => parseInt(fur.slice(i, i + 2), 16) / 255) as [number, number, number]));
    for (const name of ["time", "yaw", "roll", "stride", "going", "wave", "listen", "work", "cheer", "blink", "hop", "squash"]) gl.uniform1f(at(name), pose[name] ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pen.drawImage(canvas, 0, canvas.height - s, s, s, Math.round((x - size / 2) * SHARP), Math.round((y - size * 0.885) * SHARP), s, s);
  };
}
const FURS = ["#cfcaff", "#ff9e85", "#a5f0cf", "#ffffff", "#ffb3dc", "#a9dcff"];
/** Rows of dancers from the back to the front: where their feet are, how big they are, how far apart, and how many. */
const CROWD = [[196, 236, 186, 11], [322, 296, 232, 9], [942, 322, 236, 9], [1120, 420, 312, 7]].flatMap(([y, size, apart, many], row) =>
  Array.from({ length: many! }, (_, i) => ({ x: 960 + (i - (many! - 1) / 2) * apart! + (row % 2 ? 0 : 24), y: y! + ((i * 37) % 17) - 8, size: size!, n: row * 5 + i * 7 })),
  // Behind the one on the logo nobody stands.
).filter(({ x, y }) => y > 540 || Math.abs(x - 960) > 100);
function Crowd({ u }: { u: number }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const draw = React.useRef<ReturnType<typeof painter>>(undefined);
  React.useLayoutEffect(() => {
    const pen = canvas.current!.getContext("2d")!;
    draw.current ??= painter();
    pen.clearRect(0, 0, 2560, 1440);
    const beat = u / B;
    // Up between the beats, down on the beat, with soft knees.
    const [up, down] = [Math.abs(Math.sin(Math.PI * beat)), Math.exp(-6 * (beat % 1)) * Math.cos(11 * (beat % 1))];
    const dance = (n: number, high: number) => ({
      time: 3 + u + n * 0.13,
      yaw: 0.34 * Math.sin(Math.PI * beat * 0.5 + n),
      roll: (n % 2 ? 1 : -1) * 0.14 * Math.sin(Math.PI * beat),
      hop: up * high,
      squash: 0.13 * down,
      blink: clamp(1 - Math.abs(((u + n * 0.37) % 1.3) - 0.6) / 0.07),
      listen: n % 3 === 0 ? 1 : 0,
      cheer: n % 3 === 1 ? 1 : 0,
      wave: n % 3 === 2 ? 1 : 0,
    });
    for (const { x, y, size, n } of CROWD) {
      const there = spring(u + 0.1 - Math.abs(x - 960) * 0.00007, 15, 9);
      draw.current(pen, x, y + (1 - there) * size, size, FURS[n % FURS.length]!, dance(n, n % 3 === 1 ? 0.34 : 0.18));
    }
    // One of them lands on the logo, on the beat, and stays on top of it.
    const top = 540 - (SIZE / 2) * pose(CUTS.find((cut) => cut.name === "crowd")!.at + u).size + 9;
    const fall = u < B ? (1 - (u / B) ** 2) * 620 : 0;
    const after = Math.max(0, u - B);
    draw.current(pen, 960, top - fall, 330, FURS[0]!, { ...dance(4, u < B ? 0 : 0.2), listen: 1, wave: 0, cheer: clamp(u < B ? 1 : after * 5 - 2.2), ...(u < B ? { squash: -0.08, roll: 0 } : null) });
  }, [u]);
  return <canvas ref={canvas} width={2560} height={1440} className="absolute inset-0 size-full brightness-115 saturate-125" />;
}

const COMMAND = "npx shadcn@latest add https://makeui.xyz/r/button.json";
/** The command is typed, and the answer comes at once. */
function Command({ u }: { u: number }) {
  const n = Math.round(clamp((u - 0.08) / 0.42) * COMMAND.length);
  return (
    <div className="absolute top-[752px] left-[272px] font-mono text-[42px] leading-[1.55] tracking-[-0.03em] whitespace-pre text-white">
      <p className="m-0">
        <span className="text-[#8b8ff9]">{"› "}</span>
        {COMMAND.slice(0, Math.min(n, 21))}
        <span className="text-white/60">{COMMAND.slice(21, Math.max(21, n))}</span>
        {u < 0.55 ? <span className="ml-1 inline-block h-12 w-5 translate-y-2 bg-[#8b8ff9]" /> : null}
      </p>
      {["Checking registry.", "Created components/ui/button.tsx"].map((line, i) => (
        <p key={line} className="m-0" style={{ opacity: u >= 0.56 + i * 0.12 ? 1 : 0 }}>
          <span className="text-[#4fd1a5]">{"✔ "}</span>
          <span className="text-white/60">{line}</span>
        </p>
      ))}
    </div>
  );
}

const TINTS = ["#e4e4ff", "#ffe3d8", "#d8f5e8", "#ececf1"];
const NOTES = ["rounded-3xl", "rounded-full bg-orange-600", "rounded-lg bg-emerald-600", "rounded-3xl bg-zinc-900"];
/** The frame that an editor draws around what is chosen. */
function Handles({ u }: { u: number }) {
  const k = yoursAt(u);
  const w = SIZE + 48;
  return (
    <div className="absolute inset-0" style={{ background: TINTS[k] }}>
      <div className="absolute top-1/2 left-1/2 -translate-1/2 rounded-[3px] border-[3px] border-[#6c70f1]" style={{ width: w, height: w }}>
        {["-top-3 -left-3", "-top-3 -right-3", "-bottom-3 -left-3", "-bottom-3 -right-3"].map((at) => <span key={at} className={cn("absolute size-5 rounded-[3px] border-[3px] border-[#6c70f1] bg-white", at)} />)}
      </div>
      <div className="absolute top-[764px] left-1/2 -translate-x-1/2 rounded-full bg-[#17171b] px-8 py-3.5 font-mono text-[36px] tracking-[-0.03em] whitespace-pre text-white">{NOTES[k]}</div>
    </div>
  );
}

/** The lines a designer sees. They open the film and close it. */
function Guides({ u, ink, note, until = 99 }: { u: number; ink: string; note?: string; until?: number }) {
  const [k, h] = [out(u / 0.34) * (1 - out((u - until) / 0.3)), SIZE / 2];
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1920 1080" stroke={ink} strokeWidth="2.5" opacity={k > 0.02 ? 0.7 : 0}>
      {[-h, h].map((d) => (
        <g key={d}>
          <path d={`M${960 - 960 * k} ${540 + d}H${960 + 960 * k}`} />
          <path d={`M${960 + d} ${540 - 540 * k}V${540 + 540 * k}`} />
        </g>
      ))}
      {note ? <text x="960" y={540 + h + 62} fill={ink} stroke="none" textAnchor="middle" fontSize="34" className="font-mono" opacity={clamp((u - 0.1) / 0.1)}>{note}</text> : null}
    </svg>
  );
}

const SCENES: Record<string, Scene> = {
  open: { ground: VIOLET, Back: ({ u }) => <Guides u={u} ink="#ffffff" note="1 × 1" /> },
  ring: { ground: "#fdfdfe", words: [String(COUNT), "pieces."], Back: Ring },
  // This one and "bin" are 3D. Their pictures come from scenes.js.
  snip: { ground: "#fdfdfe" },
  market: { ground: NIGHT, Back: ({ u }) => <Whole u={u} dark><Market /></Whole> },
  dark: {
    ground: "#fdfdfe", words: ["Light,", "dark."],
    Back: ({ u }) => (
      <>
        <div className="absolute inset-0 bg-ground light"><Whole u={u} turn="" soft={5}><Metrics /></Whole><div className="absolute inset-0 bg-white/45" /></div>
        <div className="absolute inset-0 bg-[#0e0e13]" style={{ clipPath: "inset(0 0 0 50%)" }}><Whole u={u} dark turn="" soft={5}><Metrics /></Whole><div className="absolute inset-0 bg-[#0e0e13]/45" /></div>
      </>
    ),
  },
  command: { ground: NIGHT, ink: WHITE, words: ["One", "command."], Back: Command },
  bin: { ground: "#e4e4ff" },
  yours: { ground: "#e4e4ff", words: ["Make it", "yours."], Back: Handles },
  board: { ground: PAPER, Back: ({ u }) => <Whole u={u} zoom={2.7} turn="rotateX(14deg) rotateY(-12deg) rotateZ(5deg)"><Board /></Whole> },
  month: { ground: NIGHT, Back: ({ u }) => <Whole u={u} dark zoom={1.9} turn="rotateX(20deg) rotateY(16deg) rotateZ(-7deg)"><Month /></Whole> },
  shop: { ground: PAPER, Back: ({ u }) => <Whole u={u} zoom={1.9} turn="rotateX(20deg) rotateY(-16deg) rotateZ(7deg)"><Shop /></Whole> },
  inbox: { ground: NIGHT, Back: ({ u }) => <Whole u={u} dark zoom={1.9} turn="rotateX(20deg) rotateY(16deg) rotateZ(-7deg)"><Inbox /></Whole> },
  crowd: { ground: VIOLET, ink: WHITE, words: ["Your", "turn."], Back: Crowd },
  end: { ground: PAPER, Back: ({ u }) => <Guides u={u} ink="#6c70f1" until={0.42} /> },
};

/** Two halves of a sentence shoot out from behind the tile. Fast things are smeared along their way. */
function Words({ words, u, ink }: { words: [string, string]; u: number; ink: [string, string] }) {
  const long = Math.max(...words.map((w) => w.length));
  const size = long > 7 ? 148 : 184;
  const far = (at: number) => (1 - out(at / 0.24)) * 620;
  const blur = clamp((far(u - 1 / 60) - far(u)) * 0.32, 0, 46);
  return (
    <>
      <svg className="absolute size-0"><filter id="fast" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      {words.map((word, side) => (
        <div key={side} className="absolute top-1/2 h-70 w-[960px] -translate-y-1/2 overflow-hidden" style={{ left: side ? 960 : 0 }}>
          <span className="absolute top-1/2 font-semibold whitespace-nowrap" style={{ [side ? "left" : "right"]: SIZE / 2 + 40, color: ink[side], fontSize: size, lineHeight: 1.2, letterSpacing: "-0.055em", transform: `translate(${(side ? -1 : 1) * far(u)}px, -54%)`, filter: blur > 0.4 ? "url(#fast)" : undefined }}>
            {word}
          </span>
        </div>
      ))}
    </>
  );
}

/** The tile makes room, and the name comes out from behind it. */
function End({ t }: { t: number }) {
  const open = out((t - NAME_AT) / 0.55);
  const shift = aside(t);
  return (
    <>
      <div className="absolute top-1/2 h-100 -translate-y-1/2 overflow-hidden" style={{ left: 960 - shift, width: 1100 }}>
        <span className="absolute top-1/2 text-[248px] leading-[1.2] font-semibold tracking-[-0.06em] text-[#17171b]" style={{ left: SIZE / 2 + 38, transform: `translate(${(1 - open) * -800}px, -54%)`, opacity: t > NAME_AT ? 1 : 0 }}>
          makeui
        </span>
      </div>
      <p className="absolute top-[752px] m-0 w-full text-center text-[64px] font-semibold tracking-[-0.045em] text-[#17171b]">
        {"Interfaces that feel finished".split(" ").map((word, i) => {
          const k = spring(t - NAME_AT - 0.5 - i * 0.125, 14, 10);
          return <span key={word} className="inline-block overflow-hidden pr-4 align-bottom"><span className="inline-block" style={{ transform: `translateY(${(1 - k) * 110}%)` }}>{word}</span></span>;
        })}
      </p>
      <p className="absolute top-[874px] m-0 w-full text-center text-[40px] font-medium tracking-[-0.03em] text-[#6c70f1]" style={{ opacity: clamp((t - NAME_AT - 1.1) / 0.25) }}>makeui.xyz</p>
    </>
  );
}

/** The logo: its picture for this frame, on its shadow. */
function Logo({ t, picture }: { t: number; picture: ImageBitmap | null }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (!pen || !picture) return;
    pen.clearRect(0, 0, picture.width, picture.height);
    pen.drawImage(picture, 0, 0);
  }, [picture]);
  const { size, r, z } = pose(t);
  const side = SIZE * size;
  const x = 960 - aside(t);
  return (
    <>
      <div className="absolute bg-[#14143c]/40" style={{ left: x, top: 540 + side * 0.13, width: side * 0.9, height: side * 0.86, borderRadius: side * r, transform: `translate(-50%, -50%) rotate(${-z}rad)`, filter: "blur(34px)" }} />
      <canvas ref={canvas} width={880} height={880} className="absolute -translate-1/2" style={{ left: x, top: 540, width: ROOM, height: ROOM }} />
    </>
  );
}

function Moment({ t, picture, bare }: { t: number; picture: ImageBitmap | null; bare?: boolean }) {
  const i = cutAt(t);
  const { name, at } = CUTS[i]!;
  const now = SCENES[name]!;
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: now.ground }}>
      {CUTS.map((cut, n) => {
        const { Back, ground } = SCENES[cut.name]!;
        // Everything is there early, so that it is ready when its beat comes.
        if (!Back || t >= (CUTS[n + 1]?.at ?? 99) || t < cut.at - 2) return null;
        return (
          <div key={cut.name} className={cn("absolute inset-0 overflow-hidden", ground === NIGHT ? "dark" : "light")} style={{ visibility: n === i ? undefined : "hidden" }}>
            <Back u={Math.max(0, t - cut.at)} />
          </div>
        );
      })}
      {now.words ? <Words words={now.words} u={t - at} ink={name === "dark" ? [INK, WHITE] : [now.ink ?? INK, now.ink ?? INK]} /> : null}
      {name === "end" ? <End t={t} /> : null}
      {bare ? null : <Logo t={t} picture={picture} />}
    </div>
  );
}

const start = (name: string) => CUTS.find((cut) => cut.name === name)!.at;
/* What the music needs to know. The 3D worlds are added by film.mjs. */
const events = [
  ...CUTS.map((cut, i) => ({ t: cut.at, kind: cut.name === "open" || cut.name === "end" ? cut.name : "cut", name: cut.name, i })),
  ...Array.from({ length: 14 }, (_, i) => ({ t: 7.6 + i * 0.0312, kind: "type", i })),
  ...[8.06, 8.18].map((t, i) => ({ t, kind: "done", i })),
  ...YOURS.slice(1).map((_, i) => ({ t: start("yours") + 0.25 + i * 0.25, kind: "change", i })),
  ...Array.from({ length: SNIP.times }, (_, i) => ({ t: SNIP.at + (i + 0.5) * SNIP.every, kind: "snip", i })),
  { t: SNIP.at + SNIP.part, kind: "part" },
  { t: BIN.at, kind: "crunch" },
  { t: BIN.at + BIN.up, kind: "throw" },
  { t: BIN.at + BIN.down, kind: "bin" },
  ...[0, 1, 2].map((i) => ({ t: start("crowd") + i * B, kind: "hop", i })),
  { t: NAME_AT, kind: "name" },
  ...[0, 1, 2, 3].map((i) => ({ t: NAME_AT + 0.5 + i * 0.125, kind: "word", i })),
];

declare global {
  interface Window {
    /** Where the pictures of the logo are. */
    ASSETS?: string;
    film?: { LENGTH: number; events: { t: number; kind: string; i?: number }[]; ready: (n: number) => Promise<number>; draw: (n: number, bare?: boolean) => void };
  }
}

export default function Film() {
  const [{ t, picture, bare }, set] = React.useState<{ t: number; picture: ImageBitmap | null; bare?: boolean }>({ t: 0, picture: null });
  React.useEffect(() => {
    let next: ImageBitmap | null = null;
    // The film starts by day, whatever this computer likes.
    document.documentElement.classList.remove("dark");
    void document.fonts.ready.then(async () => {
      await Promise.all(PIECES.map((tile) => import(`@/components/demos/${tile.slug}`)));
      window.film = {
        LENGTH,
        events,
        /** Fetches the logo for frame n. */
        ready: async (n) => {
          const answer = await fetch(`${window.ASSETS}/out/tiles/${String(n).padStart(5, "0")}.webp`);
          if (!answer.ok) throw new Error(`There is no picture of the logo for frame ${n}. Run "node film.mjs tiles" first.`);
          next = await createImageBitmap(await answer.blob());
          return n;
        },
        /** With `bare` the logo is left out: that is for the pictures that the 3D scenes print on paper. */
        draw: (n, bare) => flushSync(() => set({ t: n / FPS, picture: next, bare })),
      };
    });
  }, []);
  return (
    <div className="light fixed inset-0 z-[9999] overflow-hidden bg-white font-sans select-none" style={{ width: 1920, height: 1080 }}>
      <Moment t={t} picture={picture} bare={bare} />
    </div>
  );
}
