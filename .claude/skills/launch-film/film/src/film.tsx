"use client";

/*
 * The makeui film: the tile stays in the middle, and the world around it changes on every beat.
 * The first worlds are 3D pictures (worlds.js). This page is the rest, made of real pieces.
 * `node film.mjs stage` copies this file to src/app/film/page.tsx, because only there can it use them. Change it here, not there.
 * Everything on screen is a function of `t` in seconds. B is one beat of the music.
 */
import * as React from "react";
import { flushSync } from "react-dom";

import MarketScreen from "@/components/demos/market-terminal";
import MetricsScreen from "@/components/demos/metrics-dashboard";
import WeekScreen from "@/components/demos/week-calendar";
import { LiveTile, type Tile } from "@/components/landing/live-tile";
import { VoiceOrb } from "@/components/ui/voice-orb";
import { cn } from "@/lib/utils";

const B = 0.5;
const LENGTH = 15;
/** The number of pieces in the library. */
const COUNT = 293;
const [INK, WHITE, PAPER, VIOLET, NIGHT] = ["#17171b", "#ffffff", "#f6f4ef", "#6c70f1", "#0e0e13"];
/** The tile, in pixels. It is as big as the one in the 3D worlds. */
const SIZE = 236;

const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const out = (k: number) => 1 - (1 - clamp(k)) ** 4;
const spring = (u: number, speed = 17, hold = 11) => (u <= 0 ? 0 : 1 - Math.exp(-hold * u) * (Math.cos(speed * u) + (hold / speed) * Math.sin(speed * u)));

const Market = React.memo(MarketScreen);
const Metrics = React.memo(MetricsScreen);
const Week = React.memo(WeekScreen);
const Tiles = React.memo(LiveTile);

interface Scene {
  at: number;
  ground: string;
  words?: [string, string];
  ink?: string;
  /** The colours of the tile and its letter. */
  tile?: [string, string];
  Back?: (props: { u: number; on: boolean }) => React.ReactNode;
}

/** A real screen that fills the picture, a little turned, and slowly comes closer. It is as high as it wants to be. */
function Whole({ u, dark, children, zoom = 2.1, turn = "rotateX(16deg) rotateY(-14deg) rotateZ(5deg)", at = "50% 50%" }: { u: number; dark?: boolean; children: React.ReactNode; zoom?: number; turn?: string; at?: string }) {
  return (
    <div className="absolute inset-0 [perspective:2400px]">
      <div className={cn("absolute top-1/2 left-1/2 bg-ground text-fg", dark ? "dark" : "light")} style={{ width: 2560 / zoom, zoom, transformOrigin: at, transform: `translate(-50%, -50%) scale(${1.08 - 0.05 * out(u / 0.5)}) ${turn}` }}>
        {children}
      </div>
    </div>
  );
}

const ROWS: Tile[][] = [
  [{ slug: "wallet-stack", ground: "sky" }, { slug: "activity-rings", room: 380 }, { slug: "voice-orb", ground: "night", room: 300 }, { slug: "calendar", ground: "peach", room: 300 }, { slug: "metric-card", room: 400 }, { slug: "ticket-tear", ground: "mint", room: 440 }],
  [{ slug: "time-dial", ground: "lilac", room: 330 }, { slug: "toast-stack", ground: "sand" }, { slug: "tool-call", ground: "night", room: 380 }, { slug: "orbit-logos", ground: "sky", room: 330 }, { slug: "race-bar-chart" }, { slug: "now-playing", ground: "mint" }],
];
/** Two rows of the library that run past each other, with room for the words between them. */
function Wall({ u }: { u: number }) {
  return ROWS.map((row, r) => (
    <div key={r} className="absolute left-1/2 flex gap-6" style={{ top: r ? 742 : -22, transform: `translateX(calc(-50% + ${(r ? 1 : -1) * mix(420, -60, out(u / 0.9))}px))` }}>
      {row.map((tile) => (
        <div key={tile.slug} className="h-90 w-120 shrink-0">
          <Tiles {...tile} className="[&_button[aria-label^=Copy]]:hidden" />
        </div>
      ))}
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
  const line = (k: number) => Array.from({ length: 160 }, (_, i) => `${i ? "L" : "M"}${-60 + i * 13} ${930 - 610 * spring((i / 160) * 1.1, 15 + k, 5 + k * 0.6)}`).join("");
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1920 1080" fill="none" strokeLinecap="round">
      <path d="M0 320H1920" stroke="#17171b" strokeWidth="3" strokeDasharray="4 16" opacity=".45" />
      {[4, 3, 2, 1, 0].map((k) => (
        <path key={k} d={line(k * 1.6)} stroke="#17171b" opacity={k ? 0.1 : 1} strokeWidth={k ? 16 : 22} pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - long} />
      ))}
    </svg>
  );
}

const COMMAND = "npx shadcn@latest add https://makeui.xyz/r/button.json";
function Command({ u }: { u: number }) {
  const n = Math.round(clamp((u - 0.12) / 0.6) * COMMAND.length);
  return (
    <div className="absolute inset-x-0 top-[790px] flex justify-center font-mono text-[42px] tracking-[-0.03em] whitespace-pre text-white">
      <span className="text-[#8b8ff9]">{"› "}</span>
      <span>{COMMAND.slice(0, Math.min(n, 21))}</span>
      <span className="text-white/60">{COMMAND.slice(21, Math.max(21, n))}</span>
      <span className="ml-1 inline-block h-12 w-5 translate-y-0.5 bg-[#8b8ff9]" />
    </div>
  );
}

/** What the tile is changed to, one after the other. */
const LOOKS = [
  { ink: "#ffffff", paint: "#6c70f1", r: 0.3, note: "borderRadius: 72" },
  { ink: "#ffffff", paint: "#f0563a", r: 0.5, note: "borderRadius: 118" },
  { ink: "#ffffff", paint: "#0f9f7a", r: 0.08, note: "borderRadius: 18" },
  { ink: "#ffffff", paint: "#17171b", r: 0.3, note: 'background: "#17171b"' },
];
const look = (u: number) => LOOKS[Math.min(3, Math.floor(u / 0.25))]!;
function Handles({ u }: { u: number }) {
  const w = SIZE + 44;
  return (
    <>
      <div className="absolute top-1/2 left-1/2 -translate-1/2 rounded-[3px] border-[3px] border-[#6c70f1]" style={{ width: w, height: w }}>
        {["-top-3 -left-3", "-top-3 -right-3", "-bottom-3 -left-3", "-bottom-3 -right-3"].map((at) => <span key={at} className={cn("absolute size-5 rounded-[3px] border-[3px] border-[#6c70f1] bg-white", at)} />)}
      </div>
      <div className="absolute top-[742px] left-1/2 -translate-x-1/2 rounded-full bg-[#17171b] px-7 py-3 font-mono text-[34px] tracking-[-0.03em] whitespace-pre text-white">{look(u).note}</div>
    </>
  );
}

/** The lines a designer sees. They open the film and close it. */
function Guides({ u, ink, note, until = 99 }: { u: number; ink: string; note?: string; until?: number }) {
  const [k, h] = [out(u / 0.34) * (1 - out((u - until) / 0.3)), SIZE / 2];
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1920 1080" stroke={ink} strokeWidth="2.5" opacity="0.7">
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

const SCENES: Scene[] = [
  { at: 0, ground: VIOLET, tile: [WHITE, VIOLET], Back: ({ u }) => <Guides u={u} ink="#ffffff" note="1 × 1" /> },
  { at: 3.5, ground: "#fdfdfe", words: [String(COUNT), "pieces."], Back: Wall },
  { at: 4.5, ground: VIOLET, ink: WHITE, words: ["Press", "it."], tile: [WHITE, VIOLET], Back: Rings },
  { at: 5, ground: NIGHT, Back: ({ u }) => <Whole u={u} dark><Market /></Whole> },
  {
    at: 5.5, ground: PAPER, words: ["Light,", "dark."],
    Back: ({ u }) => (
      <>
        <div className="absolute inset-0 opacity-45"><Whole u={u} turn=""><Metrics /></Whole></div>
        <div className="absolute inset-0 bg-[#0e0e13]" style={{ clipPath: "inset(0 0 0 50%)" }}><div className="absolute inset-0 opacity-45"><Whole u={u} dark turn=""><Metrics /></Whole></div></div>
      </>
    ),
  },
  { at: 6, ground: "#ff7a52", words: ["Real", "springs."], tile: [INK, WHITE], Back: Curve },
  { at: 6.5, ground: PAPER, Back: ({ u }) => <Whole u={u} turn="rotateX(18deg) rotateY(14deg) rotateZ(-5deg)"><Week /></Whole> },
  { at: 7, ground: NIGHT, ink: WHITE, words: ["It", "listens."], tile: [WHITE, VIOLET], Back: ({ u }) => <div className="absolute top-1/2 left-1/2 -translate-1/2" style={{ scale: 1.1 - 0.1 * out(u / 0.4) }}><VoiceOrb state="speaking" level={() => 0.45 + 0.3 * Math.sin(u * 14)} size={1060} /></div> },
  { at: 7.5, ground: NIGHT, ink: WHITE, words: ["One", "command."], Back: Command },
  { at: 8.5, ground: "#e4e4ff", words: ["Make it", "yours."], Back: Handles },
  { at: 9.5, ground: PAPER, words: ["Don’t start", "from zero."] },
  { at: 10.5, ground: "#c9f2dd", words: ["Start", "from here."], tile: [INK, WHITE] },
  { at: 11.5, ground: PAPER, Back: ({ u }) => <Guides u={u} ink="#6c70f1" until={0.42} /> },
];

function Letter({ size, r, paint, ink }: { size: number; r: number; paint: string; ink: string }) {
  return (
    <svg width={size} height={size} viewBox="1 1 30 30" className="block overflow-visible" style={{ filter: "drop-shadow(0 14px 22px rgb(20 20 60 / .28))" }}>
      <rect x="1" y="1" width="30" height="30" rx={30 * r} fill={paint} />
      <path d="M8.5 23V15.500a3.75 3.75 0 0 1 7.5 0V23M16 15.500a3.75 3.75 0 0 1 7.5 0V23" fill="none" stroke={ink} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Two halves of a sentence shoot out from behind the tile. Fast things are smeared along their way. */
function Words({ words, u, ink }: { words: [string, string]; u: number; ink: [string, string] }) {
  const long = Math.max(...words.map((w) => w.length));
  const size = long > 8 ? 148 : long > 7 ? 156 : 172;
  const far = (at: number) => (1 - out(at / 0.24)) * 620;
  const blur = clamp((far(u - 1 / 60) - far(u)) * 0.32, 0, 46);
  return (
    <>
      <svg className="absolute size-0"><filter id="fast" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      {words.map((word, side) => (
        <div key={side} className="absolute top-1/2 h-70 w-[960px] -translate-y-1/2 overflow-hidden" style={{ left: side ? 960 : 0 }}>
          <span className="absolute top-1/2 font-semibold whitespace-nowrap" style={{ [side ? "left" : "right"]: SIZE / 2 + 44, color: ink[side], fontSize: size, lineHeight: 1.2, letterSpacing: "-0.055em", transform: `translate(${(side ? -1 : 1) * far(u)}px, -54%)`, filter: blur > 0.4 ? "url(#fast)" : undefined }}>
            {word}
          </span>
        </div>
      ))}
    </>
  );
}

/** The tile makes room, and the name comes out from behind it. */
function End({ u }: { u: number }) {
  const open = out((u - 0.5) / 0.5);
  const shift = 372 * open;
  const line = "Interfaces that feel finished";
  return (
    <>
      <div className="absolute top-1/2 h-90 -translate-y-1/2 overflow-hidden" style={{ left: 960 - shift, width: 1000 }}>
        <span className="absolute top-1/2 text-[222px] leading-[1.2] font-semibold tracking-[-0.06em] text-[#17171b]" style={{ left: SIZE / 2 + 38, transform: `translate(${(1 - open) * -720}px, -54%)`, opacity: u > 0.5 ? 1 : 0 }}>
          makeui
        </span>
      </div>
      <p className="absolute top-[738px] m-0 w-full text-center text-[62px] font-semibold tracking-[-0.045em] text-[#17171b]">
        {line.split(" ").map((word, i) => {
          const k = spring(u - 1 - i * 0.125, 14, 10);
          return <span key={word} className="inline-block overflow-hidden pr-4 align-bottom"><span className="inline-block" style={{ transform: `translateY(${(1 - k) * 110}%)` }}>{word}</span></span>;
        })}
      </p>
      <p className="absolute top-[858px] m-0 w-full text-center text-[38px] font-medium tracking-[-0.03em] text-[#6c70f1]" style={{ opacity: clamp((u - 1.6) / 0.25) }}>makeui.xyz</p>
      <div className="absolute top-1/2" style={{ left: 960 - shift, transform: "translate(-50%, -50%)" }}><Letter size={SIZE} r={0.3} paint={VIOLET} ink={WHITE} /></div>
    </>
  );
}

function Moment({ t }: { t: number }) {
  const i = SCENES.findLastIndex((scene) => scene.at <= t + 1e-6);
  const now = SCENES[i]!;
  const u = t - now.at;
  const [paint, ink] = now.tile ?? [VIOLET, WHITE];
  const mine = now.words?.[0] === "Make it" ? look(u) : null;
  // Every cut hits the tile, and so does every change of it.
  const hit = mine ? u % 0.25 : u;
  const last = now.at === 11.5;
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: now.ground }}>
      {SCENES.map((scene, n) => {
        const { Back } = scene;
        // Everything is there a second early, so that it is ready when its beat comes.
        if (!Back || t >= (SCENES[n + 1]?.at ?? 99) || t < scene.at - 1.6) return null;
        return (
          <div key={scene.at} className={cn("absolute inset-0 overflow-hidden", scene.ground === NIGHT ? "dark" : "light")} style={{ visibility: n === i ? undefined : "hidden" }}>
            <Back u={Math.max(0, t - scene.at)} on={n === i} />
          </div>
        );
      })}
      {now.words ? <Words words={now.words} u={u} ink={now.words[0] === "Light," ? [INK, WHITE] : [now.ink ?? INK, now.ink ?? INK]} /> : null}
      {last ? (
        <End u={u} />
      ) : (
        <div className="absolute top-1/2 left-1/2" style={{ transform: `translate(-50%, -50%) scale(${mix(i ? 1.24 : 0.3, 1, spring(hit + 0.012, 19, 12))}) rotate(${(1 - spring(hit + 0.012, 16, 10)) * (i % 2 ? -9 : 9)}deg)` }}>
          <Letter size={SIZE} r={mine?.r ?? 0.3} paint={mine?.paint ?? paint} ink={mine?.ink ?? ink} />
        </div>
      )}
    </div>
  );
}

/* What the music needs to know. The 3D worlds are added by film.mjs. */
const events = [
  { t: 0, kind: "open" },
  ...SCENES.slice(1).map((scene, i) => ({ t: scene.at, kind: scene.at === 11.5 ? "home" : "cut", i })),
  ...Array.from({ length: 18 }, (_, i) => ({ t: 7.62 + i * 0.0333, kind: "type", i })),
  ...[8.75, 9, 9.25].map((t, i) => ({ t, kind: "change", i })),
  { t: 12, kind: "name" },
  ...[0, 1, 2, 3].map((i) => ({ t: 12.5 + i * 0.125, kind: "word", i })),
];

declare global {
  interface Window {
    film?: { LENGTH: number; events: { t: number; kind: string; i?: number }[]; draw: (t: number) => void };
  }
}

export default function Film() {
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    void document.fonts.ready.then(async () => {
      await Promise.all(ROWS.flat().map((tile) => import(`@/components/demos/${tile.slug}`)));
      window.film = { LENGTH, events, draw: (at) => flushSync(() => setT(at)) };
    });
  }, []);
  return (
    <div className="light fixed inset-0 z-[9999] overflow-hidden bg-white font-sans select-none" style={{ width: 1920, height: 1080 }}>
      <Moment t={t} />
    </div>
  );
}
