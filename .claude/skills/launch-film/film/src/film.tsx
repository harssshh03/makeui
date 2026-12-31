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
import WeekScreen from "@/components/demos/week-calendar";
import { LiveTile, type Tile } from "@/components/landing/live-tile";
import { VoiceOrb } from "@/components/ui/voice-orb";
import { cn } from "@/lib/utils";

import { aside, clamp, CUTS, cutAt, FPS, LENGTH, NAME_AT, out, pose, spring, YOURS, yoursAt } from "./cuts";

/** The number of pieces in the library. */
const COUNT = 296;
const [INK, WHITE, PAPER, VIOLET, NIGHT] = ["#17171b", "#ffffff", "#f6f4ef", "#6c70f1", "#0e0e13"];
/** The tile in pixels, and the picture it is in. Both as big as in the 3D worlds. */
const SIZE = 270;
const ROOM = 660;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const Tiles = React.memo(LiveTile);
const [Market, Metrics, Week, Board, Month, Shop, Inbox] = [MarketScreen, MetricsScreen, WeekScreen, BoardScreen, MonthScreen, ShopScreen, InboxScreen].map((screen) => React.memo(screen as () => React.ReactNode));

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

const ROWS: Tile[][] = [
  [{ slug: "wallet-stack", ground: "sky" }, { slug: "activity-rings", room: 380 }, { slug: "voice-orb", ground: "night", room: 300 }, { slug: "calendar", ground: "peach", room: 300 }, { slug: "metric-card", room: 400 }, { slug: "ticket-tear", ground: "mint", room: 440 }],
  [{ slug: "world-toggle", ground: "peach", room: 500 }, { slug: "control-center", ground: "lilac", room: 340 }, { slug: "tool-call", ground: "night", room: 380 }, { slug: "orbit-logos", ground: "sky", room: 330 }, { slug: "race-bar-chart" }, { slug: "now-playing", ground: "mint" }],
];
const Card = ({ tile }: { tile: Tile }) => (
  <div className="h-90 w-120 shrink-0">
    <Tiles {...tile} className="[&_button[aria-label^=Copy]]:hidden" />
  </div>
);

/** Two rows of the library that run past each other, with room for the words between them. */
function Wall({ u }: { u: number }) {
  return ROWS.map((row, r) => (
    <div key={r} className="absolute left-1/2 flex gap-6" style={{ top: r ? 742 : -22, transform: `translateX(calc(-50% + ${(r ? 1 : -1) * (mix(520, -20, out(u / 0.8)) - u * 60)}px))` }}>
      {row.map((tile) => <Card key={tile.slug} tile={tile} />)}
    </div>
  ));
}

/** The library as a floor and a ceiling that we fly through. */
function Flight({ u }: { u: number }) {
  const run = mix(0, 620, out(u / 1.6)) + u * 160;
  return [0, 1].map((side) => (
    <div key={side} className="absolute inset-x-0 overflow-hidden" style={side ? { top: 706, bottom: 0 } : { top: 0, bottom: 706 }}>
      <div className="absolute inset-0" style={{ perspective: 620, perspectiveOrigin: side ? "50% -120px" : "50% calc(100% + 120px)" }}>
        <div className="absolute left-1/2 grid grid-cols-4 gap-6" style={{ width: 1992, marginLeft: -996, [side ? "top" : "bottom"]: 0, transformOrigin: side ? "50% 0" : "50% 100%", transform: `rotateX(${side ? 58 : -58}deg) translateY(${(side ? 1 : -1) * (run - 780)}px)` }}>
          {[...ROWS[side]!, ...ROWS[1 - side]!].map((tile) => <Card key={tile.slug} tile={tile} />)}
        </div>
      </div>
    </div>
  ));
}

/** Rings that run out from the tile when it is pressed. */
function Rings({ u }: { u: number }) {
  const tones = ["#6c70f1", "#7f83f7", "#5a5ee6", "#9396fb"];
  return Array.from({ length: 13 }, (_, i) => {
    const n = 12 - i;
    const size = SIZE + 60 + n * 190 * spring(u + 0.05 - n * 0.008, 13, 8);
    return <div key={n} className="absolute top-1/2 left-1/2 -translate-1/2" style={{ width: size, height: size, borderRadius: size * 0.3, background: tones[n % 4] }} />;
  });
}

/** How things move here: past the mark, and back. */
function Curve({ u }: { u: number }) {
  const long = out(u / 0.42);
  const line = (k: number) => Array.from({ length: 160 }, (_, i) => `${i ? "L" : "M"}${-60 + i * 13} ${930 - 640 * spring((i / 160) * 1.1, 15 + k, 5 + k * 0.6)}`).join("");
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1920 1080" fill="none" strokeLinecap="round">
      <path d="M0 290H1920" stroke="#17171b" strokeWidth="3" strokeDasharray="4 16" opacity=".45" />
      {[4, 3, 2, 1, 0].map((k) => (
        <path key={k} d={line(k * 1.6)} stroke="#17171b" opacity={k ? 0.1 : 1} strokeWidth={k ? 16 : 22} pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - long} />
      ))}
    </svg>
  );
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

/** Zeros as far as you can see. */
function Zeros({ u }: { u: number }) {
  return Array.from({ length: 5 }, (_, r) => (
    <div key={r} className="absolute left-1/2 font-semibold tracking-[-0.02em] whitespace-nowrap text-[#17171b]/8" style={{ top: -118 + r * 262, fontSize: 300, lineHeight: 1, transform: `translateX(calc(-50% + ${(r % 2 ? 1 : -1) * (mix(260, 0, out(u / 0.7)) - u * 110)}px))` }}>
      {"0".repeat(18)}
    </div>
  ));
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
  wall: { ground: "#fdfdfe", words: [String(COUNT), "pieces."], Back: Wall },
  press: { ground: VIOLET, ink: WHITE, words: ["Press", "it."], Back: Rings },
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
  spring: { ground: "#ff7a52", words: ["Real", "springs."], Back: Curve },
  week: { ground: PAPER, Back: ({ u }) => <Whole u={u} turn="rotateX(18deg) rotateY(14deg) rotateZ(-5deg)"><Week /></Whole> },
  voice: { ground: NIGHT, ink: WHITE, words: ["It", "listens."], Back: ({ u }) => <div className="absolute top-1/2 left-1/2 -translate-1/2 brightness-[.82]" style={{ scale: 1.12 - 0.1 * out(u / 0.4) }}><VoiceOrb state="speaking" level={() => 0.45 + 0.3 * Math.sin(u * 14)} size={1300} /></div> },
  command: { ground: NIGHT, ink: WHITE, words: ["One", "command."], Back: Command },
  yours: { ground: "#e4e4ff", words: ["Make it", "yours."], Back: Handles },
  board: { ground: PAPER, Back: ({ u }) => <Whole u={u} zoom={2.7} turn="rotateX(14deg) rotateY(-12deg) rotateZ(5deg)"><Board /></Whole> },
  month: { ground: NIGHT, Back: ({ u }) => <Whole u={u} dark zoom={1.9} turn="rotateX(20deg) rotateY(16deg) rotateZ(-7deg)"><Month /></Whole> },
  shop: { ground: PAPER, Back: ({ u }) => <Whole u={u} zoom={1.9} turn="rotateX(20deg) rotateY(-16deg) rotateZ(7deg)"><Shop /></Whole> },
  inbox: { ground: NIGHT, Back: ({ u }) => <Whole u={u} dark zoom={1.9} turn="rotateX(20deg) rotateY(16deg) rotateZ(-7deg)"><Inbox /></Whole> },
  zero: { ground: PAPER, words: ["Don’t start", "from zero."], Back: Zeros },
  here: { ground: "#c9f2dd", words: ["Start", "from here."], Back: Flight },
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

function Moment({ t, picture }: { t: number; picture: ImageBitmap | null }) {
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
      <Logo t={t} picture={picture} />
    </div>
  );
}

/* What the music needs to know. The 3D worlds are added by film.mjs. */
const events = [
  ...CUTS.map((cut, i) => ({ t: cut.at, kind: cut.name === "open" || cut.name === "end" ? cut.name : "cut", name: cut.name, i })),
  ...Array.from({ length: 14 }, (_, i) => ({ t: 7.6 + i * 0.0312, kind: "type", i })),
  ...[8.06, 8.18].map((t, i) => ({ t, kind: "done", i })),
  ...YOURS.slice(1).map((_, i) => ({ t: 8.75 + i * 0.25, kind: "change", i })),
  { t: NAME_AT, kind: "name" },
  ...[0, 1, 2, 3].map((i) => ({ t: NAME_AT + 0.5 + i * 0.125, kind: "word", i })),
];

declare global {
  interface Window {
    /** Where the pictures of the logo are. */
    ASSETS?: string;
    film?: { LENGTH: number; events: { t: number; kind: string; i?: number }[]; ready: (n: number) => Promise<number>; draw: (n: number) => void };
  }
}

export default function Film() {
  const [{ t, picture }, set] = React.useState<{ t: number; picture: ImageBitmap | null }>({ t: 0, picture: null });
  React.useEffect(() => {
    let next: ImageBitmap | null = null;
    // The film starts by day, whatever this computer likes.
    document.documentElement.classList.remove("dark");
    void document.fonts.ready.then(async () => {
      await Promise.all(ROWS.flat().map((tile) => import(`@/components/demos/${tile.slug}`)));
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
        draw: (n) => flushSync(() => set({ t: n / FPS, picture: next })),
      };
    });
  }, []);
  return (
    <div className="light fixed inset-0 z-[9999] overflow-hidden bg-white font-sans select-none" style={{ width: 1920, height: 1080 }}>
      <Moment t={t} picture={picture} />
    </div>
  );
}
