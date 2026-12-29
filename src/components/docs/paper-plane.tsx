"use client";

import * as React from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";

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
    (t) => 1 + 0.9 * Math.sin(Math.min(1, t * 1.4) * Math.PI) - 0.4 * t,
  );
}

/** Landing: sweep in from the left and settle on the trail, already pointing the right way. */
function back(rest: number, x: number, y: number) {
  const turn = (rest * Math.PI) / 180;
  const lead = Math.hypot(x, y) * 0.3;
  const flight = sample(
    [{ x, y }, { x: x * 0.62, y: y * 0.95 }, { x: -Math.cos(turn) * lead, y: -Math.sin(turn) * lead }, { x: 0, y: 0 }],
    rest,
    (t) => 1 - (1 - t) ** 1.9,
    (t) => 0.6 + 0.4 * t + 0.7 * Math.sin(t * Math.PI),
  );
  // End on exactly nought, whichever way round it came.
  const extra = Math.round(flight.rotate.at(-1)! / 360) * 360;
  flight.rotate = flight.rotate.map((r) => r - extra);
  return flight;
}

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** A folded paper plane with lit, shaded and keel facets. Points right. */
function PlaneSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 48" aria-hidden="true" className={className} style={{ filter: "drop-shadow(0 1.5px 2px rgb(0 0 0 / 0.28))" }}>
      <defs>
        <linearGradient id="plane-lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3eaf5" />
        </linearGradient>
        <linearGradient id="plane-mid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dfe7f3" />
          <stop offset="1" stopColor="#c3cfe2" />
        </linearGradient>
        <linearGradient id="plane-dark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9eadc6" />
          <stop offset="1" stopColor="#b9c6db" />
        </linearGradient>
      </defs>
      {/* Right wing, tilted away so it sits in shade. */}
      <path d="M77 21 L16 26 L9 41 Z" fill="url(#plane-mid)" />
      {/* Keel, the inner fold. */}
      <path d="M77 21 L16 26 L30 31 Z" fill="url(#plane-dark)" />
      {/* Left wing, catching the light. */}
      <path d="M77 21 L16 26 L6 5 Z" fill="url(#plane-lit)" />
      <path d="M77 21 L6 5 L28 14 Z" fill="#ffffff" opacity="0.9" />
      <path d="M77 21 L28 14 L16 26 Z" fill="#eef3fa" />
      <g fill="none" stroke="#8fa0bb" strokeWidth="0.9" strokeLinejoin="round" strokeLinecap="round">
        <path d="M77 21 L6 5 L16 26 L9 41 Z" />
        <path d="M77 21 L16 26" opacity="0.8" />
        <path d="M77 21 L28 14" opacity="0.6" />
      </g>
    </svg>
  );
}

export interface PaperPlaneProps {
  spot: React.Ref<HTMLSpanElement>;
  nose: React.RefObject<HTMLSpanElement | null>;
  /** Sweeps in and lands when the page opens. */
  arrives?: boolean;
  /** Width of the plane, as a class. */
  className?: string;
}

/**
 * The plane on the trail. Whoever draws the trail moves `spot` and turns `nose`.
 * Press the plane and it banks away out of the page, circles back and lands where it was.
 */
export function PaperPlane({ spot, nose, arrives = false, className = "w-7" }: PaperPlaneProps) {
  const reduced = useReducedMotion();
  const flight = useAnimationControls();
  const flutter = useAnimationControls();
  const root = React.useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = React.useState(false);

  const land = React.useCallback(
    async (left: number) => {
      // The page may have scrolled in the meantime, so ask only now which way is forward.
      const home = back(Number(nose.current?.dataset.turn ?? 90), -(left + 200), -120);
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
    await land(left);
    setBusy(false);
  };

  React.useEffect(() => {
    if (arrives && !reduced) void land(root.current?.getBoundingClientRect().left ?? 0);
  }, [arrives, land, reduced]);

  return (
    <span ref={spot} className="absolute top-0 left-0 z-20 size-0 will-change-transform">
      <button
        ref={root}
        type="button"
        aria-label="Send the paper plane"
        onClick={fly}
        className="pointer-events-auto absolute grid min-h-9 min-w-9 -translate-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 outline-none transition-[scale] duration-200 hover:scale-112 active:scale-94 motion-reduce:transform-none"
      >
        <motion.span animate={flight} className="grid place-items-center">
          <span ref={nose} className="grid place-items-center">
            <motion.span animate={flutter} style={{ transformPerspective: 500 }} className="grid">
              <motion.span
                animate={reduced || busy ? undefined : { x: [0, 1.5, 0], rotate: [0, 2.5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="grid"
              >
                <PlaneSvg className={className} />
              </motion.span>
            </motion.span>
          </span>
        </motion.span>
      </button>
    </span>
  );
}
