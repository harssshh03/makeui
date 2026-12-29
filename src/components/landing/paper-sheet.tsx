"use client";

import * as React from "react";
import { animate, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/** Sent to the sheet by the paper plane: open here, or fold away because the plane takes off again. */
export interface PaperEvent {
  open: boolean;
  /** Where the plane is, counted from the middle of the sheet, and where it points in degrees. */
  x?: number;
  y?: number;
  turn?: number;
}

export function sendPaper(sheet: HTMLElement, detail: PaperEvent) {
  sheet.dispatchEvent(new CustomEvent("paper", { detail }));
}

/** Degrees the sheet lies askew, until you reach for it. */
const TILT = -1.5;
/** Where the folds of the corners start, as a part of the width. */
const FOLD = 0.62;

type Point = readonly [x: number, y: number];

const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const soft = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Goes a little too far and comes back. */
const spring = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;

/** The point on the other side of the line from a to b, which is where a folded corner lies. */
function mirror(p: Point, a: Point, b: Point): Point {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [2 * (a[0] + k * dx) - p[0], 2 * (a[1] + k * dy) - p[1]];
}

/**
 * The plane at 0, a flat sheet at 1. First the wings open to the four sides, then the two corners that made the nose
 * swing out. In this order: the lower half, the shade in the fold, the upper half, and the two corners.
 */
function facets(t: number, w: number, h: number, from: { x: number; y: number; turn: number }) {
  const [cos, sin] = [Math.cos(from.turn), Math.sin(from.turn)];
  // The plane is drawn in a box of 64 by 48 and is 32 pixels wide.
  const plane = (px: number, py: number): Point => {
    const [a, b] = [(px - 32) / 2, (py - 24) / 2];
    return [w / 2 + from.x + a * cos - b * sin, h / 2 + from.y + a * sin + b * cos];
  };
  const wide = part(t, 0, 0.6);
  const wings = (spring(wide) + soft(wide)) / 2;
  const nose = soft(part(t, 0.4, 0.84));
  const fold = w * FOLD;

  const [left, right]: [Point, Point] = [[0, h / 2], [w, h / 2]];
  const tip = mix(plane(61, 24), right, wings);
  const half = (corner: Point, edge: Point, outer: Point, wing: Point, keel: Point) => {
    const [a, k] = [mix(wing, corner, wings), mix(keel, left, wings)];
    const f = mix(mix(wing, plane(61, 24), 0.5), edge, wings);
    const away = mix(mix(keel, plane(61, 24), 0.6), outer, wings);
    return { sheet: [k, a, f, tip], corner: [f, mix(mirror(away, f, tip), away, nose), tip] };
  };
  const up = half([0, 0], [fold, 0], [w, 0], plane(4, 5), plane(18, 22));
  const down = half([0, h], [fold, h], [w, h], plane(9, 44), plane(19, 27));
  const keel = [tip, mix(plane(18.5, 20.5), left, wings), mix(plane(19.5, 30.5), left, wings)];
  return [down.sheet, keel, up.sheet, up.corner, down.corner];
}

const INKS = ["#6c70f1", "#4a4ecb", "#9599ff", "#7f83f7", "#565ae0"];

/**
 * A sheet of paper that the plane unfolds into. Without the plane, or without script, it simply lies there open.
 * Children get `data-open` on the sheet around them to come in with.
 */
export function PaperSheet({ children, className, onFold }: { children: React.ReactNode; className?: string; onFold?: (open: boolean) => void }) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const folds = React.useRef<SVGSVGElement>(null);
  const [open, setOpen] = React.useState(true);
  const turned = React.useEffectEvent((next: boolean) => {
    setOpen(next);
    onFold?.(next);
  });

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let run: ReturnType<typeof animate> | undefined;
    let shown = true;
    const listen = (e: Event) => {
      const { open: next, x = 0, y = 0, turn = 0 } = (e as CustomEvent<PaperEvent>).detail;
      if (next === shown) return;
      shown = next;
      run?.stop();
      const shapes = folds.current?.querySelectorAll("polygon");
      const wrap = folds.current;
      if (!wrap || !shapes) return;
      if (!next || reduced) {
        wrap.style.opacity = "0";
        turned(next);
        return;
      }
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const from = { x, y, turn: ((turn - TILT) * Math.PI) / 180 };
      let done = false;
      wrap.style.opacity = "1";
      run = animate(0, 1, {
        duration: 1.25,
        ease: "linear",
        onUpdate: (t) => {
          const ink = 100 * (1 - soft(part(t, 0.24, 0.86)));
          facets(t, w, h, from).forEach((points, i) => {
            shapes[i]?.setAttribute("points", points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" "));
            shapes[i]?.style.setProperty("--ink", `${ink.toFixed(1)}%`);
          });
          // The real sheet, with its round corners, is under the folded one before that lets go.
          if (t > 0.8 && !done) {
            done = true;
            turned(true);
          }
          wrap.style.opacity = String(1 - part(t, 0.88, 1));
        },
      });
    };
    el.addEventListener("paper", listen);
    return () => {
      run?.stop();
      el.removeEventListener("paper", listen);
    };
  }, [reduced]);

  return (
    <div ref={box} data-land="" data-open={open || undefined} className={cn("group/paper relative", className)}>
      <div
        style={{ "--tilt": `${TILT}deg` } as React.CSSProperties}
        className="h-full rotate-(--tilt) transition-[rotate] duration-500 ease-[cubic-bezier(.34,1.5,.64,1)] focus-within:rotate-0 hover:rotate-0 motion-reduce:transition-none"
      >
        <div className="relative h-full rounded-2xl bg-bg opacity-0 shadow-[var(--shadow-tactile-raised)] group-data-open/paper:opacity-100">
          {/* The paper remembers how it was folded. */}
          {["0 0, 100% 0, 100% 50%", "100% 50%, 100% 100%, 0 100%"].map((points) => (
            <span key={points} aria-hidden="true" style={{ left: `${FOLD * 100}%`, clipPath: `polygon(${points})` }} className="pointer-events-none absolute inset-y-0 right-0 rounded-r-2xl bg-fg/[.022]" />
          ))}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-fg/[.028]" />
          <div className="relative">{children}</div>
        </div>
        <svg ref={folds} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible opacity-0">
          {INKS.map((ink) => (
            <polygon
              key={ink}
              strokeWidth="1.5"
              strokeLinejoin="round"
              style={{ fill: `color-mix(in oklab, ${ink} var(--ink, 100%), var(--bg))`, stroke: `color-mix(in oklab, ${ink} var(--ink, 100%), var(--bg))` }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
