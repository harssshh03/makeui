"use client";

import * as React from "react";
import { play } from "cuelume";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwiseIcon, CaretRightIcon, CaretUpDownIcon } from "@phosphor-icons/react";

import { CopyButton } from "@/components/copy-button";
import { MANAGERS, usePackageManager } from "@/components/docs/install-command";
import { LiveCode, writeOut, type Knobs, type Values } from "@/components/landing/live-code";
import { PaperSheet } from "@/components/landing/paper-sheet";
import { Marker } from "@/components/site/marker-cloud";
import { Button } from "@/components/ui/button";
import { DotMatrixLoader, type DotMatrixLoaderProps } from "@/components/ui/dot-matrix-loader";
import { LineChart } from "@/components/ui/line-chart";
import { VoiceOrb, type OrbState } from "@/components/ui/voice-orb";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface Piece {
  slug: string;
  name: string;
  /** The code on the sheet. Every `$name` is something you can change. */
  code: string;
  knobs: Knobs;
  /** What it stands on in the window. */
  ground: string;
  /** Shows the piece with these values. Some of them can be changed on the piece as well. */
  Show: (props: { v: Values; hot: string | null; set: (key: string, value: string | number) => void }) => React.ReactNode;
}

/* White text is readable on all of them. */
const PAINTS = ["#5b5fe6", "#d6336c", "#0b7a5b", "#c2410c"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

/** Something to hold on the piece itself. It changes the same number as the one in the code. */
function Handle({ side, value, min, max, by, hot, set, className, style }: {
  side: "bottom" | "right" | "corner";
  value: number;
  min: number;
  max: number;
  /** How much a move of the pointer adds. */
  by: (dx: number, dy: number) => number;
  hot: boolean;
  set: (value: number) => void;
  className: string;
  style?: React.CSSProperties;
}) {
  const from = React.useRef<{ x: number; y: number; value: number } | null>(null);
  const [held, setHeld] = React.useState(false);
  const leave = () => {
    from.current = null;
    setHeld(false);
  };
  return (
    <span
      aria-hidden="true"
      style={style}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = { x: e.clientX, y: e.clientY, value };
        setHeld(true);
      }}
      onPointerMove={(e) => {
        const g = from.current;
        if (!g) return;
        const next = Math.round(Math.min(max, Math.max(min, g.value + by(e.clientX - g.x, e.clientY - g.y))));
        if (next !== value) set(next);
      }}
      onPointerUp={leave}
      onPointerCancel={leave}
      className={cn("group/hold absolute z-1 grid size-9 -translate-1/2 touch-none place-items-center", className)}
    >
      <span className={cn("block rounded-full bg-white shadow-[0_1px_3px_rgb(20_20_60/.35),0_4px_10px_-2px_rgb(20_20_60/.3)] transition-[scale] duration-300 ease-[cubic-bezier(.3,1.8,.5,1)] group-hover/hold:scale-120", { bottom: "h-2 w-7", right: "h-7 w-2", corner: "size-2.5" }[side], (held || hot) && "scale-125")} />
      <span className={cn("pointer-events-none absolute rounded-full bg-[#141418] px-2 py-1 font-mono text-[11px] leading-none text-white tabular-nums opacity-0 transition-[opacity,scale] duration-200", held || hot ? "scale-100 opacity-100" : "scale-75", { bottom: "top-8", right: "left-8", corner: "-top-6" }[side])}>{value}</span>
    </span>
  );
}

const PIECES: Piece[] = [
  {
    slug: "button",
    name: "Button",
    code: `import { Button } from "@/components/ui/button"

<Button className="text-white" style={{
  height: $height,
  paddingInline: $padding,
  borderRadius: $corners,
  background: "$paint",
}}>
  $label
</Button>`,
    knobs: {
      height: { kind: "number", start: 72, from: 36, min: 32, max: 120 },
      padding: { kind: "number", start: 40, from: 14, min: 12, max: 80 },
      corners: { kind: "number", start: 36, from: 4, min: 0, max: 60 },
      paint: { kind: "color", start: PAINTS[0]!, options: PAINTS },
      label: { kind: "text", start: "Make it mine" },
    },
    ground: "from-[#e3f1ff] to-[#a9d3ff]",
    Show: ({ v, hot, set }) => {
      const [height, padding, corners] = [Number(v.height), Number(v.padding), Number(v.corners)];
      const round = Math.min(corners, height / 2);
      return (
        <span className="relative">
          <Button className="text-lg text-white" style={{ height, paddingInline: padding, borderRadius: corners, background: String(v.paint) }}>
            {v.label || "\u00a0"}
          </Button>
          <Handle side="bottom" value={height} min={32} max={120} by={(_, dy) => dy * 2} hot={hot === "height"} set={(n) => set("height", n)} className="top-full left-1/2 cursor-ns-resize" />
          <Handle side="right" value={padding} min={12} max={80} by={(dx) => dx} hot={hot === "padding"} set={(n) => set("padding", n)} className="top-1/2 left-full cursor-ew-resize" />
          <Handle side="corner" value={corners} min={0} max={60} by={(dx, dy) => (dx + dy) / 1.2} hot={hot === "corners"} set={(n) => set("corners", n)} className="cursor-nwse-resize" style={{ left: 7 + round * 0.5, top: 7 + round * 0.5 }} />
        </span>
      );
    },
  },
  {
    slug: "line-chart",
    name: "Chart",
    code: `import { LineChart } from "@/components/ui/line-chart"

<LineChart
  title="Kilometres walked"
  steps={["Mon", "Tue", "Wed", "Thu", "Fri"]}
  series={[{
    label: "This week",
    values: [$mon, $tue, $wed, $thu, $fri],
  }]}
/>`,
    knobs: {
      mon: { kind: "number", start: 3, from: 6, min: 0, max: 12, pull: 8 },
      tue: { kind: "number", start: 6, from: 3, min: 0, max: 12, pull: 8 },
      wed: { kind: "number", start: 4, from: 7, min: 0, max: 12, pull: 8 },
      // The highest day stays where it is, so the axis does not jump while the others move.
      thu: { kind: "number", start: 8, from: 8, min: 0, max: 12, pull: 8 },
      fri: { kind: "number", start: 6, from: 2, min: 0, max: 12, pull: 8 },
    },
    ground: "from-[#ffe9df] to-[#ffbd9c]",
    Show: ({ v }) => (
      <div className="w-full max-w-md rounded-2xl bg-bg p-5 pl-3 shadow-[var(--shadow-tactile-surface)]">
        <LineChart
          title="Kilometres walked"
          steps={DAYS}
          series={[{ label: "This week", values: DAYS.map((day) => Number(v[day.toLowerCase()])) }]}
          height={190}
        />
      </div>
    ),
  },
  {
    slug: "voice-orb",
    name: "Orb",
    code: `import { VoiceOrb } from "@/components/ui/voice-orb"

<VoiceOrb
  state="$state"
  level={() => $level}
  colors={[
    "$deep",
    "$warm",
    "$light",
  ]}
/>`,
    knobs: {
      state: { kind: "pick", start: "speaking", options: ["speaking", "thinking", "idle"] },
      level: { kind: "number", start: 0.3, from: 0, min: 0, max: 1, step: 0.1, pull: 12 },
      deep: { kind: "color", start: "#1f5fa8", options: ["#1f5fa8", "#5b2fc4", "#0b6b5a", "#a01b52"] },
      warm: { kind: "color", start: "#ff9d6c", options: ["#ff9d6c", "#ff7ab8", "#8fe3b0", "#ffd84d"] },
      light: { kind: "color", start: "#fff3dc", options: ["#fff3dc", "#e6ecff", "#ffe3ef"] },
    },
    ground: "from-[#ecebff] to-[#bfc1ff]",
    Show: ({ v }) => (
      <VoiceOrb
        state={v.state as OrbState}
        level={() => Number(v.level)}
        colors={[String(v.deep), String(v.warm), String(v.light)]}
        size={270}
      />
    ),
  },
  {
    slug: "dot-matrix-loader",
    name: "Loader",
    code: `import { DotMatrixLoader } from
  "@/components/ui/dot-matrix-loader"

<DotMatrixLoader
  pattern="$pattern"
  dots={$dots}
  size={$size}
  className="text-[$paint]"
/>`,
    knobs: {
      pattern: { kind: "pick", start: "ring", options: ["ring", "wave", "spiral", "rain", "blink"] },
      dots: { kind: "number", start: 7, from: 3, min: 3, max: 9, pull: 14 },
      size: { kind: "number", start: 16, from: 5, min: 4, max: 18, pull: 9 },
      paint: { kind: "color", start: PAINTS[0]!, options: PAINTS },
    },
    ground: "from-[#fff4d9] to-[#ffdb85]",
    Show: ({ v }) => (
      // The class name on the sheet is made up while you play, so here the colour comes from around it.
      <span className="grid" style={{ color: String(v.paint) }}>
        <DotMatrixLoader pattern={v.pattern as DotMatrixLoaderProps["pattern"]} dots={Number(v.dots)} size={Number(v.size)} className="text-inherit" />
      </span>
    ),
  },
];

const starts = (piece: Piece): Values => Object.fromEntries(Object.entries(piece.knobs).map(([key, knob]) => [key, knob.start]));

const iconButton =
  "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg active:scale-90 motion-reduce:active:scale-100";

/** The new word comes up from below, the old one leaves at the top. */
function Roll({ children, className }: { children: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative inline-grid overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 36 }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** One line to copy. A press on the first word changes the package manager, and copying runs a highlighter over it. */
function CommandBar({ slug }: { slug: string }) {
  const [manager, pick] = usePackageManager();
  const [marked, setMarked] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const [word = "", ...rest] = manager.prefix.split(" ");
  const next = MANAGERS[(MANAGERS.findIndex((m) => m.id === manager.id) + 1) % MANAGERS.length]!;
  const url = `${REGISTRY_BASE_URL}/${slug}.json`;
  const words = "flex min-w-0 flex-wrap items-center gap-x-[1ch] gap-y-0.5";

  return (
    <div className="flex w-full items-center gap-2 py-2 pr-2 pl-3 text-left font-mono text-xs text-fg sm:h-15 sm:pl-5 sm:text-[13px]">
      <CaretRightIcon weight="bold" aria-hidden="true" className="size-4 shrink-0 text-[#8b8ff9] max-sm:hidden" />
      <div className="relative min-w-0">
        <div className={cn(words, "px-2 py-1.5")}>
          <span className="flex items-center gap-[1ch] whitespace-nowrap">
            <button
              type="button"
              aria-label={`Package manager: ${manager.label}. Change it to ${next.label}`}
              onClick={() => pick(next.id)}
              data-cuelume-tap=""
              className="group/pm -ml-2 inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-full border-0 bg-fg/10 pr-1 pl-2 text-fg outline-none transition-[background-color,scale] hover:bg-fg/18 focus-visible:bg-fg/25 focus-visible:shadow-none active:scale-95 motion-reduce:active:scale-100"
            >
              <Roll>{word}</Roll>
              <CaretUpDownIcon weight="bold" aria-hidden="true" className="size-3.5 opacity-60 transition-opacity group-hover/pm:opacity-100" />
            </button>
            {rest.join(" ")}
          </span>
          <span className="flex min-w-0 max-w-full items-baseline whitespace-nowrap opacity-75">
            {REGISTRY_BASE_URL}/<Roll>{slug}</Roll>.json
          </span>
        </div>
        {/* The same words in ink on yellow, uncovered from the left and covered again from the left. */}
        <div
          aria-hidden="true"
          style={{ clipPath: marked ? "inset(0 0 0 0 round 14px)" : "inset(0 100% 0 0 round 14px)" }}
          className={cn(
            words,
            "pointer-events-none absolute inset-0 content-center bg-[#ffd84d] px-2 py-1.5 text-[#3d3005] motion-reduce:transition-none",
            marked ? "transition-[clip-path] duration-500 ease-[cubic-bezier(.5,0,.2,1)]" : "opacity-0 transition-opacity duration-300",
          )}
        >
          <span className="whitespace-nowrap">
            {word} <span className="inline-block w-3" /> {rest.join(" ")}
          </span>
          <span className="whitespace-nowrap">{url}</span>
        </div>
      </div>
      <CopyButton
        text={`${manager.prefix} ${url}`}
        label="Copy install command"
        onCopied={() => {
          setMarked(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setMarked(false), 1500);
        }}
        className="ml-auto size-10 rounded-full bg-fg/10 text-fg hover:bg-fg/18 hover:text-fg focus-visible:bg-fg/25 focus-visible:shadow-none"
      />
    </div>
  );
}

/** The plane arrives as a sheet with your code on it. Whatever you change on the sheet changes the piece beside it. */
export function InstallPanel() {
  const reduced = useReducedMotion();
  const [slug, setSlug] = React.useState(PIECES[0]!.slug);
  const [edits, setEdits] = React.useState<Record<string, Values>>({});
  /** 0 to 1 while the numbers run to their places, to show that they are alive. */
  const [intro, setIntro] = React.useState(1);
  const run = React.useRef<ReturnType<typeof animate>>(undefined);
  React.useEffect(() => () => run.current?.stop(), []);

  const piece = PIECES.find((p) => p.slug === slug)!;
  const mine = edits[slug] ?? {};
  const touched = Object.keys(mine).length > 0;

  const show = () => {
    run.current?.stop();
    if (reduced) return setIntro(1);
    setIntro(0);
    run.current = animate(0, 1, { duration: 1, delay: 0.25, ease: "linear", onUpdate: setIntro });
  };

  // While the plane is on its way, the numbers wait at the beginning.
  const fold = (open: boolean) => {
    if (open) return show();
    run.current?.stop();
    setIntro(0);
  };

  const values = Object.fromEntries(
    Object.entries({ ...starts(piece), ...mine }).map(([key, value], i) => {
      const knob = piece.knobs[key];
      if (knob?.kind !== "number" || intro >= 1 || key in mine) return [key, value];
      const k = 1 - (1 - Math.min(1, Math.max(0, intro * 1.5 - i * 0.1))) ** 3;
      const step = knob.step ?? 1;
      return [key, Number((Math.round((knob.from + (Number(value) - knob.from) * k) / step) * step).toFixed(2))];
    }),
  );

  /** The value that changes right now lights up in both places. */
  const [hot, setHot] = React.useState<string | null>(null);
  const cool = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(cool.current), []);
  const change = (key: string, value: string | number) => {
    run.current?.stop();
    setIntro(1);
    setHot(key);
    clearTimeout(cool.current);
    cool.current = setTimeout(() => setHot(null), 700);
    if (typeof value === "number") play("tap");
    setEdits((all) => ({ ...all, [slug]: { ...all[slug], [key]: value } }));
  };

  return (
    <div>
      <div className="arrive mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
        <h2 className="display m-0 text-[1.75rem] text-fg sm:text-[2.25rem]">
          Now it’s{" "}
          <Marker stroke="highlight" color="#ffd84d" delay={0.2}>
            yours
          </Marker>
        </h2>
        <p className="m-0 max-w-md text-base leading-relaxed text-body">One command puts the code in your project. Pull the button into shape, or change a number in the code. It is the same thing.</p>
      </div>

      <PaperSheet onFold={fold} className="dark text-fg [--bg:#15151a]">
        <div className="flex h-14 items-center gap-1 px-2 sm:px-3">
          <div role="group" aria-label="Piece in the window" className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">
            {PIECES.map(({ slug: pick, name }) => (
              <button
                key={pick}
                type="button"
                aria-pressed={pick === slug}
                data-cuelume-tap=""
                onClick={() => {
                  if (pick === slug) return;
                  setSlug(pick);
                  show();
                }}
                className={cn(
                  "relative isolate h-9 shrink-0 cursor-pointer rounded-xl border-0 bg-transparent px-3.5 text-[13px] font-medium outline-none transition-[color,scale] active:scale-95 focus-visible:bg-fg/10 motion-reduce:active:scale-100 sm:px-4",
                  pick === slug ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                {pick === slug ? (
                  <motion.span
                    layoutId="install-pick"
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-fg/10"
                  />
                ) : null}
                {name}
              </button>
            ))}
          </div>
          <span className="flex-1" />
          <AnimatePresence initial={false}>
            {touched ? (
              <motion.button
                type="button"
                aria-label="Undo your changes"
                title="Undo your changes"
                data-cuelume-tap=""
                onClick={() => {
                  setEdits((all) => ({ ...all, [slug]: {} }));
                  show();
                }}
                initial={{ opacity: 0, scale: 0.5, rotate: 90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: -180 }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 26 }}
                className={iconButton}
              >
                <ArrowCounterClockwiseIcon weight="bold" aria-hidden="true" className="size-4" />
              </motion.button>
            ) : null}
          </AnimatePresence>
          <CopyButton text={writeOut(piece.code, piece.knobs, values)} label="Copy this code" />
        </div>

        <div className="grid gap-y-5 px-2 sm:px-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <LiveCode key={slug} code={piece.code} knobs={piece.knobs} values={values} mine={mine} onChange={change} className="self-center px-3 max-lg:order-2 max-lg:pb-3 sm:px-4 lg:min-h-88 lg:py-6" />
          <div className="light relative isolate grid min-h-72 min-w-0 place-items-center overflow-hidden rounded-[1.25rem] px-4 py-8 text-fg sm:min-h-88 lg:min-h-104">
            <AnimatePresence initial={false}>
              <motion.span key={slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0.99 }} transition={{ duration: reduced ? 0 : 0.35 }} className={cn("absolute inset-0 -z-10 bg-linear-to-br", piece.ground)} />
            </AnimatePresence>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={slug}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.14 } }}
                transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 320, damping: 24 }}
                className="flex w-full justify-center"
              >
                <piece.Show v={values} hot={hot} set={change} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <CommandBar slug={slug} />
      </PaperSheet>
    </div>
  );
}
