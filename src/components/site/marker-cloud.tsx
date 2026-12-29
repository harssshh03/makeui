"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export type MarkerStroke = "highlight" | "circle" | "underline" | "scribble" | "box";

export interface MarkerWord {
  text: string;
  /** 1 is small, 5 is large. */
  size?: 1 | 2 | 3 | 4 | 5;
  stroke?: MarkerStroke;
  /** Any CSS colour. Left out, words take turns with the five pens. */
  color?: string;
  href?: string;
  /** Drawn as soon as the cloud scrolls into view. */
  marked?: boolean;
}

export interface MarkerCloudProps {
  words: MarkerWord[];
  /** Called with every marked word, each time one changes. */
  onMarkedChange?: (marked: string[]) => void;
  /** Called when the pointer or focus lands on a word, and with null when it leaves. */
  onPoint?: (word: MarkerWord | null) => void;
  className?: string;
}

const PENS = ["#ffd84d", "#ff9ec4", "#8fe3b0", "#8fd0ff", "#ffb37a"];
const STROKES: MarkerStroke[] = ["highlight", "circle", "underline", "scribble", "box"];
const SIZES = {
  1: "text-base",
  2: "text-xl",
  3: "text-2xl sm:text-3xl",
  4: "text-3xl sm:text-[2.6rem]",
  5: "text-4xl sm:text-6xl",
};
const TILT = [-3, 2, -1, 3, 0, -2, 1];

/** The same word always gets the same wobble, so the server and the browser agree. */
function shaky(seed: string) {
  let n = Array.from(seed).reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return (range: number) => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return (n / 4294967295 - 0.5) * 2 * range;
  };
}

/** One continuous line, the way a hand would do it. Drawn in pixels, so the pen never stretches. */
export function strokePath(kind: MarkerStroke, w: number, h: number, seed: string) {
  const r = shaky(seed + kind);
  const p = (x: number, y: number, wobble = 0.05) =>
    `${(x + r(h * wobble)).toFixed(1)} ${(y + r(h * wobble)).toFixed(1)}`;
  switch (kind) {
    case "highlight":
      return `M${p(h * 0.17, h * 0.57)}C${p(w * 0.3, h * 0.5)} ${p(w * 0.65, h * 0.62)} ${p(w - h * 0.17, h * 0.53)}`;
    case "underline":
      return `M${p(0, h * 0.95)}C${p(w * 0.3, h * 0.86)} ${p(w * 0.7, h * 0.9)} ${p(w, h * 0.9)}C${p(w * 0.75, h * 0.98)} ${p(w * 0.45, h)} ${p(w * 0.22, h * 1.08)}`;
    case "circle":
      return `M${p(w * 0.18, h * 0.06)}C${p(-w * 0.16, h * 0.1)} ${p(-w * 0.12, h * 1.05)} ${p(w * 0.45, h * 1.06)}C${p(w * 1.05, h * 1.08)} ${p(w * 1.16, h * 0.2)} ${p(w * 0.72, 0)}C${p(w * 0.5, -h * 0.12)} ${p(w * 0.16, -h * 0.04)} ${p(w * 0.02, h * 0.22)}`;
    case "scribble": {
      const turns = Math.max(4, Math.round(w / (h * 0.42)));
      let d = `M${p(0, h * 0.8)}`;
      for (let i = 1; i <= turns; i++) d += `L${p((w * i) / turns, i % 2 ? h * 0.18 : h * 0.84)}`;
      return d;
    }
    case "box":
      return `M${p(-h * 0.1, h * 0.04)}L${p(w + h * 0.1, 0)}L${p(w + h * 0.06, h * 1.02)}L${p(-h * 0.12, h)}L${p(-h * 0.06, -h * 0.06)}`;
  }
}

/** Marks its text with a felt-tip pen. Use it alone inside a headline, or let the cloud do it. */
export function Marker({
  children,
  stroke = "highlight",
  color = PENS[0]!,
  on = true,
  delay = 0,
  className,
}: {
  children: string;
  stroke?: MarkerStroke;
  color?: string;
  on?: boolean;
  /** Seconds to wait before drawing. */
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const [box, setBox] = React.useState<{ w: number; h: number } | null>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const thick = stroke === "highlight" ? 0.56 : stroke === "scribble" ? 0.16 : 0.085;
  const long = stroke === "highlight" || stroke === "underline" ? 0.32 : 0.55;

  return (
    <span ref={ref} className={cn("relative isolate inline-block whitespace-nowrap", className)}>
      {box ? (
        <svg
          aria-hidden="true"
          width={box.w}
          height={box.h}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 overflow-visible",
            // Ink sits behind the letters, so on a dark page it has to dim for them to stay readable.
            stroke === "highlight" ? "dark:opacity-45" : stroke === "scribble" && "dark:opacity-65",
          )}
        >
          <motion.path
            d={strokePath(stroke, box.w, box.h, children)}
            stroke={color}
            strokeWidth={Math.max(2.5, box.h * thick)}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    pathLength: { duration: on ? long : 0.22, delay: on ? delay : 0, ease: [0.5, 0, 0.2, 1] },
                    opacity: { duration: 0.06, delay: on ? delay : 0.16 },
                  }
            }
          />
        </svg>
      ) : null}
      {children}
    </span>
  );
}

/** A loose pile of words you can go over with a marker. Point to try the pen, press to keep the mark. */
export function MarkerCloud({ words, onMarkedChange, onPoint, className }: MarkerCloudProps) {
  const root = React.useRef<HTMLUListElement>(null);
  const seen = useInView(root, { once: true, amount: 0.3 });
  const [marked, setMarked] = React.useState(() => words.filter((w) => w.marked).map((w) => w.text));
  const [pointed, setPointed] = React.useState<string | null>(null);

  return (
    <ul
      ref={root}
      data-slot="marker-cloud"
      onPointerLeave={() => {
        setPointed(null);
        onPoint?.(null);
      }}
      className={cn(
        "m-0 flex list-none flex-wrap items-center justify-center gap-x-2 gap-y-1.5 p-0 sm:gap-x-3",
        className,
      )}
    >
      {words.map((word, i) => {
        const kept = marked.includes(word.text);
        const lit = pointed === word.text;
        const point = () => {
          setPointed(word.text);
          onPoint?.(word);
        };
        const shared = {
          onPointerEnter: (e: React.PointerEvent) => {
            if (e.pointerType === "mouse") point();
          },
          onFocus: point,
          onBlur: () => {
            setPointed(null);
            onPoint?.(null);
          },
          className:
            "block cursor-pointer rounded-xl border-0 bg-transparent px-2.5 py-1.5 font-semibold tracking-tight text-fg no-underline outline-none transition-transform duration-300 ease-[cubic-bezier(.34,1.8,.64,1)] hover:scale-105 active:scale-95 focus-visible:shadow-[var(--focus-ring)] motion-reduce:transform-none",
        };
        const inner = (
          <Marker
            stroke={word.stroke ?? STROKES[i % STROKES.length]}
            color={word.color ?? PENS[i % PENS.length]}
            on={lit || (kept && seen)}
            delay={lit ? 0 : kept ? 0.12 * marked.indexOf(word.text) : 0}
            className="px-1"
          >
            {word.text}
          </Marker>
        );
        return (
          <li
            key={word.text}
            className={cn("leading-tight", SIZES[word.size ?? 2])}
            style={{ rotate: `${TILT[i % TILT.length]}deg` }}
          >
            {word.href ? (
              <a href={word.href} {...shared}>
                {inner}
              </a>
            ) : (
              <button
                type="button"
                aria-pressed={kept}
                onClick={() => {
                  const next = kept ? marked.filter((m) => m !== word.text) : [...marked, word.text];
                  setMarked(next);
                  onMarkedChange?.(next);
                  if (kept) setPointed(null);
                }}
                {...shared}
              >
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
