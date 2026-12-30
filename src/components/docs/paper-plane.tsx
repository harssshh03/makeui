"use client";

import * as React from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const FRAMES = 72;
const EXIT_SECONDS = 2.6;
const RETURN_SECONDS = 2.2;

type Point = { x: number; y: number };
type Flight = { x: number[]; y: number[]; rotate: number[]; scale: number[] };

function cubic(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function cubicTangent(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  return {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
  };
}

/**
 * Turns a curve into keyframes. The nose always follows the path, `ease` shapes the speed along it,
 * and `scaleAt` fakes distance. Angles are counted from the way the plane points at rest.
 */
function sample(points: [Point, Point, Point, Point], rest: number, ease: (t: number) => number, scaleAt: (t: number) => number): Flight {
  const out: Flight = { x: [], y: [], rotate: [], scale: [] };
  for (let i = 0; i <= FRAMES; i++) {
    const t = ease(i / FRAMES);
    const pos = cubic(t, ...points);
    const d = cubicTangent(Math.min(Math.max(t, 0.001), 0.999), ...points);
    let angle = (Math.atan2(d.y, d.x) * 180) / Math.PI - rest;
    // Never spin the long way round.
    const before = out.rotate.at(-1) ?? 0;
    while (angle - before > 180) angle -= 360;
    while (angle - before < -180) angle += 360;
    out.x.push(pos.x);
    out.y.push(pos.y);
    out.rotate.push(angle);
    out.scale.push(scaleAt(t));
  }
  return out;
}

/** Take-off: leave the way it points, swing up and out of the screen. */
function away(rest: number, x: number, y: number) {
  const turn = (rest * Math.PI) / 180;
  const lead = Math.hypot(x, y) * 0.32;
  return sample(
    [{ x: 0, y: 0 }, { x: Math.cos(turn) * lead, y: Math.sin(turn) * lead }, { x: x * 0.62, y: y * 0.42 }, { x, y }],
    rest,
    (t) => t ** 1.65,
    (t) => 1 + 0.6 * Math.sin(Math.min(1, t * 1.4) * Math.PI) - 0.4 * t,
  );
}

/** Landing: sweep in and settle on the trail, already pointing the right way. */
function back(rest: number, x: number, y: number) {
  const turn = (rest * Math.PI) / 180;
  const lead = Math.hypot(x, y) * 0.3;
  const flight = sample(
    [{ x, y }, { x: x * 0.62, y: y * 0.95 }, { x: -Math.cos(turn) * lead, y: -Math.sin(turn) * lead }, { x: 0, y: 0 }],
    rest,
    (t) => 1 - (1 - t) ** 1.9,
    (t) => 0.6 + 0.4 * t + 0.5 * Math.sin(t * Math.PI),
  );
  // End on exactly nought, whichever way round it came.
  const extra = Math.round(flight.rotate.at(-1)! / 360) * 360;
  flight.rotate = flight.rotate.map((r) => r - extra);
  return flight;
}

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** The tones of the folds, from the wing in the light to the one in the shade. */
const FOLDS = [
  { points: "62,24 2,3 9,14", tone: "#b4b7ff" },
  { points: "62,24 9,14 14,21.5", tone: "#8f93fb" },
  { points: "62,24 9,34 14,26.5", tone: "#7276f0" },
  { points: "62,24 2,45 9,34", tone: "#5c60e4" },
  { points: "62,24 14,21.5 18,24 14,26.5", tone: "#363a9e" },
];

/** A dart, seen from above: two wings with a crease in each, and the dark fold between them. Points right, and opens up when it first appears. */
function PlaneSvg({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 48"
      aria-hidden="true"
      initial={reduced ? false : { scaleY: 0.12 }}
      animate={{ scaleY: 1 }}
      transition={{ type: "spring", duration: 0.7, bounce: 0.35, delay: 0.5 }}
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn("overflow-visible", className)}
    >
      {FOLDS.map(({ points, tone }) => (
        <polygon key={tone} points={points} fill={tone} stroke={tone} />
      ))}
    </motion.svg>
  );
}

export interface PaperPlaneProps {
  spot: React.Ref<HTMLSpanElement>;
  nose: React.RefObject<HTMLSpanElement | null>;
  /** Width of the plane, as a class. */
  className?: string;
}

/**
 * The plane on the trail. Whoever draws the trail moves `spot` and turns `nose`.
 * Press the plane and it banks away out of the page, circles back and lands where it was.
 */
export function PaperPlane({ spot, nose, className = "w-7" }: PaperPlaneProps) {
  const reduced = useReducedMotion();
  const flight = useAnimationControls();
  const flutter = useAnimationControls();
  const [busy, setBusy] = React.useState(false);

  const land = React.useCallback(
    async (x: number, y: number) => {
      // The page may have scrolled in the meantime, so ask only now which way is forward.
      const home = back(Number(nose.current?.dataset.turn ?? 90), x, y);
      flight.set({ x: home.x[0]!, y: home.y[0]!, rotate: home.rotate[0]!, scale: home.scale[0]! });
      void flutter.start({ rotateX: [0, -24, 18, -10, 5, 0], transition: { duration: RETURN_SECONDS, ease: "easeInOut" } });
      await flight.start({ ...home, transition: { duration: RETURN_SECONDS, ease: "linear" } });
      flight.set({ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 });
    },
    [flight, flutter, nose],
  );

  const fly = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (busy) return;
    setBusy(true);
    if (reduced) {
      await flight.start({ opacity: 0, transition: { duration: 0.25 } });
      await sleep(500);
      await flight.start({ opacity: 1, transition: { duration: 0.35 } });
      setBusy(false);
      return;
    }
    const { left, top } = e.currentTarget.getBoundingClientRect();
    const rest = Number(nose.current?.dataset.turn ?? 90);
    void flutter.start({ rotateX: [0, 28, -22, 16, -10, 4, 0], transition: { duration: EXIT_SECONDS, ease: "easeInOut" } });
    await flight.start({ ...away(rest, window.innerWidth - left + 180, -(Math.max(top, 0) + 260)), transition: { duration: EXIT_SECONDS, ease: "linear" } });
    await sleep(350);
    await land(-(left + 200), -120);
    setBusy(false);
  };

  return (
    <span ref={spot} className="absolute top-0 left-0 z-20 size-0 will-change-transform">
      <button
        type="button"
        aria-label="Send the paper plane"
        onClick={fly}
        // The shadow hangs on the button, so it stays below the plane whichever way it turns.
        className="group/plane pointer-events-auto absolute grid drop-shadow-[0_3px_2.5px_rgb(40_40_110/.28)] min-h-9 min-w-9 -translate-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 outline-none transition-[scale] duration-200 active:scale-90 motion-reduce:transform-none"
      >
        <motion.span animate={flight} className="grid place-items-center">
          <span ref={nose} className="grid place-items-center">
            <motion.span animate={flutter} style={{ transformPerspective: 500 }} className="grid">
              <motion.span
                animate={reduced || busy ? undefined : { x: [0, 1.5, 0], rotate: [0, 2.5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="grid"
              >
                {/* It tips a wing when you point at it. */}
                <PlaneSvg className={cn("transition-[rotate,scale] duration-300 ease-[cubic-bezier(.34,1.6,.64,1)] group-hover/plane:-rotate-10 group-hover/plane:scale-x-110 group-hover/plane:scale-y-85 motion-reduce:transition-none", className)} />
              </motion.span>
            </motion.span>
          </span>
        </motion.span>
      </button>
    </span>
  );
}
