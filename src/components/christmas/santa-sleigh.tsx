"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "motion/react";

/** The sleigh is drawn pointing right; this tilts it up-right while it waits. */
const IDLE_ANGLE = -24;
const FRAMES = 72;
const EXIT_SECONDS = 2.6;
const RETURN_SECONDS = 2.2;

type Point = { x: number; y: number };

function cubic(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  return {
    x:
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x,
    y:
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y,
  };
}

function cubicTangent(
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
): Point {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x),
    y:
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y),
  };
}

type Flight = {
  x: number[];
  y: number[];
  rotate: number[];
  scale: number[];
};

function sample(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  ease: (t: number) => number,
  scaleAt: (t: number) => number,
): Flight {
  const out: Flight = { x: [], y: [], rotate: [], scale: [] };
  let prev: number | null = null;

  for (let i = 0; i <= FRAMES; i++) {
    const t = ease(i / FRAMES);
    const pos = cubic(t, p0, p1, p2, p3);
    const d = cubicTangent(
      Math.min(Math.max(t, 0.001), 0.999),
      p0,
      p1,
      p2,
      p3,
    );

    let angle = (Math.atan2(d.y, d.x) * 180) / Math.PI;
    if (prev !== null) {
      while (angle - prev > 180) angle -= 360;
      while (angle - prev < -180) angle += 360;
    }
    prev = angle;

    out.x.push(pos.x);
    out.y.push(pos.y);
    out.rotate.push(angle);
    out.scale.push(scaleAt(t));
  }

  return out;
}

const heading = (IDLE_ANGLE * Math.PI) / 180;

function buildExit(endX: number, endY: number): Flight {
  const lead = Math.hypot(endX, endY) * 0.32;
  return sample(
    { x: 0, y: 0 },
    { x: Math.cos(heading) * lead, y: Math.sin(heading) * lead },
    { x: endX * 0.62, y: endY * 0.42 },
    { x: endX, y: endY },
    (t) => Math.pow(t, 1.65),
    (t) => 1 - 0.55 * Math.pow(t, 1.1),
  );
}

function buildReturn(startX: number, startY: number): Flight {
  const lead = Math.hypot(startX, startY) * 0.3;
  return sample(
    { x: startX, y: startY },
    { x: startX * 0.62, y: startY * 0.95 },
    { x: -Math.cos(heading) * lead, y: -Math.sin(heading) * lead },
    { x: 0, y: 0 },
    (t) => 1 - Math.pow(1 - t, 1.9),
    (t) => 0.45 + 0.55 * t,
  );
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const css = `
@keyframes xs-nose {
  0%, 100% { opacity: .5 }
  50% { opacity: 1 }
}
@keyframes xs-spark {
  0% { opacity: 0; transform: translateX(8px) scale(.3); }
  25% { opacity: 1 }
  100% { opacity: 0; transform: translateX(-16px) scale(1.15); }
}
@keyframes xs-gallop {
  from { transform: rotate(-26deg) }
  to { transform: rotate(26deg) }
}
.xs-nose { animation: xs-nose 1.6s ease-in-out infinite; }
.xs-spark { transform-box: fill-box; transform-origin: center; animation: xs-spark .9s ease-out infinite; }
.xs-fly .xs-leg-a { animation: xs-gallop .42s ease-in-out infinite alternate; }
.xs-fly .xs-leg-b { animation: xs-gallop .42s ease-in-out infinite alternate-reverse; }
@media (prefers-reduced-motion: reduce) {
  .xs-nose, .xs-spark, .xs-leg-a, .xs-leg-b { animation: none !important; }
}
`;

const SPARKS: [number, number, number][] = [
  [-3, 41, 0],
  [-10, 30, 0.12],
  [-16, 47, 0.26],
  [-22, 36, 0.4],
  [-28, 50, 0.55],
  [-7, 53, 0.68],
  [-34, 41, 0.8],
];

function SleighSvg({
  className,
  flying,
}: {
  className?: string;
  flying: boolean;
}) {
  const uid = React.useId().replace(/:/g, "");
  const redId = `${uid}-red`;
  const goldId = `${uid}-gold`;
  const brownId = `${uid}-brown`;
  const sackId = `${uid}-sack`;
  const glowId = `${uid}-glow`;

  return (
    <svg
      viewBox="0 0 128 58"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible ${className ?? ""} ${flying ? "xs-fly" : ""}`}
    >
      <style>{css}</style>
      <defs>
        <linearGradient id={redId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef4455" />
          <stop offset="1" stopColor="#a01226" />
        </linearGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fbe28a" />
          <stop offset="0.55" stopColor="#d9a53a" />
          <stop offset="1" stopColor="#a87a1c" />
        </linearGradient>
        <linearGradient id={brownId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8754a" />
          <stop offset="1" stopColor="#6b4423" />
        </linearGradient>
        <linearGradient id={sackId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d3ab75" />
          <stop offset="1" stopColor="#8f6b3d" />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor="#ff3b3b" stopOpacity=".95" />
          <stop offset="1" stopColor="#ff3b3b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {flying &&
        SPARKS.map(([x, y, delay], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              className="xs-spark"
              d="M0 -3.2 L1 -1 L3.2 0 L1 1 L0 3.2 L-1 1 L-3.2 0 L-1 -1Z"
              fill={i % 2 ? "#fff" : "#ffe9a0"}
              style={{ animationDelay: `${delay}s` }}
            />
          </g>
        ))}

      <g className="xs-leg-a" style={{ transformOrigin: "86px 38px" }} opacity=".75">
        <path d="M86 38 L81 50" stroke="#5a3a1f" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="80.7" cy="50.4" r="1.5" fill="#2b1a0c" />
      </g>
      <g className="xs-leg-b" style={{ transformOrigin: "96px 38px" }} opacity=".75">
        <path d="M96 38 L103 50" stroke="#5a3a1f" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="103.4" cy="50.4" r="1.5" fill="#2b1a0c" />
      </g>

      <g transform="rotate(-10 17 12)">
        <rect x="12.5" y="7.5" width="9" height="8" rx="1" fill="#2f9e6a" />
        <path d="M17 7.5 V15.5 M12.5 11.5 H21.5" stroke="#f6d365" strokeWidth="1.3" />
      </g>
      <g transform="rotate(12 25 13)">
        <rect x="22" y="9.5" width="6.5" height="6.5" rx="1" fill="#3b82f6" />
        <path d="M25.2 9.5 V16 M22 12.7 H28.5" stroke="#fff" strokeWidth="1.1" />
      </g>

      <path d="M10 36 C6 27 10 17 19 15.5 C27 14 31 22 30 36 Z" fill={`url(#${sackId})`} />
      <path d="M12 28 C14 22 17 19 21 18" stroke="#e6c892" strokeWidth="1.2" opacity=".6" strokeLinecap="round" />
      <path d="M14 17.5 C18 15 24 15 27.5 18" stroke="#7a4a22" strokeWidth="2" strokeLinecap="round" />

      <path d="M33 38 C31.5 28 35 20.5 41.5 20.5 C48 20.5 50.5 28 49 38 Z" fill={`url(#${redId})`} />
      <path d="M41.5 21 V36" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="32.5" y="29.5" width="17" height="3.2" fill="#262626" />
      <rect x="39" y="29" width="5" height="4.2" rx=".8" fill={`url(#${goldId})`} />
      <circle cx="41.5" cy="14.5" r="5.2" fill="#f7c9a4" />
      <circle cx="42" cy="16" r="1.4" fill="#f29a8a" opacity=".5" />
      <path d="M36.4 14.8 C35.6 24 47.4 24 46.6 14.8 C44.4 18 38.6 18 36.4 14.8 Z" fill="#fff" stroke="#dfe6ee" strokeWidth=".6" />
      <path d="M38.5 7 C35.5 5.5 32.5 7.5 32.5 11" stroke="#d41f33" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M36.6 12.6 C36.8 7.8 39.4 5.6 42.4 5.8 C45.8 6 47.6 9 47.2 12.6 C44.8 10.8 39.2 10.8 36.6 12.6 Z" fill={`url(#${redId})`} />
      <path d="M35.8 12.2 Q41.8 9.8 48 12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32.5" cy="12.2" r="2.4" fill="#fff" />
      <circle cx="43.2" cy="14" r=".8" fill="#3a2a1d" />
      <circle cx="45.2" cy="15.6" r="1.2" fill="#e89a86" />

      <path d="M8 53 H55 C62 53 64 46 59 42" stroke={`url(#${goldId})`} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 53 C4 53 3.5 47 7 45" stroke={`url(#${goldId})`} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M22 53 V44.5 M46 53 V44.5" stroke={`url(#${goldId})`} strokeWidth="2" />

      <path d="M8 26 C8 38 15 45 25 45 H51 C58 45 62 38 62 29 C60 33 56 34.5 51 34.5 H18 C13 34.5 10 31 8 26 Z" fill={`url(#${redId})`} />
      <path d="M9 27 C11 33 15 35.5 20 35.5 H50 C55 35.5 59 33 61 30" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 41 C24 43 42 43 52 40" stroke={`url(#${goldId})`} strokeWidth="1" opacity=".8" strokeLinecap="round" />
      <path d="M8 26 C6 22 9 18 13 19" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M62 29 C64 25 62 22 59 23" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46.5 24 C49 25 52 26.5 54 28" stroke="#d41f33" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="55" cy="28.6" r="2.1" fill="#fff" />

      <path d="M97 31 C84 27 66 27 56 29" stroke="#7a4a22" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M96 35 C84 36 72 38 60 40" stroke="#7a4a22" strokeWidth="1" strokeLinecap="round" opacity=".8" />
      <circle cx="77" cy="30" r="2.8" fill="#fff" />
      <ellipse cx="92" cy="33" rx="15.5" ry="7.5" fill={`url(#${brownId})`} />
      <ellipse cx="90" cy="37" rx="9" ry="3.4" fill="#f3dcc0" opacity=".85" />
      <path d="M80 29 C88 26 98 27 104 30" stroke="#c9946a" strokeWidth="1.2" opacity=".6" strokeLinecap="round" />

      <g className="xs-leg-b" style={{ transformOrigin: "83px 38px" }}>
        <path d="M83 38 L77 50" stroke="#7a4e29" strokeWidth="3" strokeLinecap="round" />
        <circle cx="76.7" cy="50.4" r="1.6" fill="#2b1a0c" />
      </g>
      <g className="xs-leg-a" style={{ transformOrigin: "100px 38px" }}>
        <path d="M100 38 L107 50" stroke="#7a4e29" strokeWidth="3" strokeLinecap="round" />
        <circle cx="107.4" cy="50.4" r="1.6" fill="#2b1a0c" />
      </g>

      <path d="M100 29 C103 23 106 19 108 16 L115 20 C113 26 111 31 109 36 C106 38 102 37 100 35 Z" fill={`url(#${brownId})`} />
      <path d="M104 27 C107 30 107 34 106 37" stroke="#c82333" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="106.2" cy="37.8" r="1.5" fill={`url(#${goldId})`} />
      <path d="M97 27.5 C100 31 100 36 98 40" stroke="#c82333" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="99.2" cy="34" r="1.1" fill={`url(#${goldId})`} />

      <path d="M111 16 C108 12 107 15 109 18 Z" fill="#9a6a3f" />
      <ellipse cx="114.5" cy="20.5" rx="6.6" ry="4.4" transform="rotate(18 114.5 20.5)" fill={`url(#${brownId})`} />
      <ellipse cx="119.5" cy="23.5" rx="3.2" ry="2.5" fill="#f3dcc0" />
      <circle cx="121.8" cy="23.8" r="6.5" fill={`url(#${glowId})`} className="xs-nose" />
      <circle cx="121.8" cy="23.8" r="2.2" fill="#ff3b3b" />
      <circle cx="121" cy="23" r=".7" fill="#fff" opacity=".8" />
      <circle cx="116" cy="19" r="1" fill="#1b1209" />

      <g stroke="#dfc07e" strokeWidth="1.4" strokeLinecap="round" fill="none">
        <path d="M112 16 C110 10 111 6 109 2 M111 10.5 C108 9.5 106 9.8 104.5 11 M110.2 6.5 C112 5 113.4 3.6 115 3.4" />
        <path opacity=".75" d="M116 16 C117 10 119 7 122 5 M118 10.5 C120 9.5 122 9.8 123.5 11" />
      </g>
    </svg>
  );
}

export function SantaSleigh({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const flight = useAnimationControls();
  const flutter = useAnimationControls();
  const holder = React.useRef<HTMLButtonElement>(null);

  const [state, setState] = React.useState<"idle" | "flying" | "returning">("idle");

  async function fly() {
    if (state !== "idle") return;
    setState("flying");

    if (reduce) {
      await flight.start({ opacity: 0, transition: { duration: 0.25 } });
      await sleep(500);
      await flight.start({ opacity: 1, transition: { duration: 0.35 } });
      setState("idle");
      return;
    }

    const rect = holder.current?.getBoundingClientRect();
    const left = rect?.left ?? 0;
    const top = Math.max(rect?.top ?? 0, 0);

    const away = buildExit(window.innerWidth - left + 180, -(top + 260));
    void flutter.start({
      rotateX: [0, 28, -22, 16, -10, 4, 0],
      rotate: [0, -5, 4, -3, 2, -1, 0],
      transition: { duration: EXIT_SECONDS, ease: "easeInOut" },
    });
    await flight.start({
      x: away.x,
      y: away.y,
      rotate: away.rotate,
      scale: away.scale,
      transition: { duration: EXIT_SECONDS, ease: "linear" },
    });

    setState("returning");
    await sleep(450);

    const back = buildReturn(-(left + 200), 170);
    flight.set({
      x: back.x[0],
      y: back.y[0],
      rotate: back.rotate[0],
      scale: back.scale[0],
    });
    void flutter.start({
      rotateX: [0, -24, 18, -10, 5, 0],
      rotate: [0, 4, -3, 2, -1, 0],
      transition: { duration: RETURN_SECONDS, ease: "easeInOut" },
    });
    await flight.start({
      x: back.x,
      y: back.y,
      rotate: back.rotate,
      scale: back.scale,
      transition: { duration: RETURN_SECONDS, ease: "linear" },
    });

    flight.set({ x: 0, y: 0, rotate: IDLE_ANGLE, scale: 1, opacity: 1 });
    setState("idle");
  }

  return (
    <div
      className={`xmas-only relative z-20 flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2 ${className ?? ""}`}
    >
      <AnimatePresence>
        {state === "idle" && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.3 }}
            className="font-hand relative top-[5px] z-10 mr-1 shrink-0 text-xs leading-none text-muted select-none min-[420px]:top-2 min-[420px]:mr-3 min-[420px]:text-lg sm:top-[9px] sm:mr-1.5 sm:text-xl"
          >
            click me
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        ref={holder}
        type="button"
        aria-label="send santa's sleigh"
        onClick={fly}
        whileHover={reduce || state !== "idle" ? undefined : { scale: 1.12, y: -2 }}
        whileTap={reduce || state !== "idle" ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="relative z-0 block h-8 w-10 shrink-0 cursor-pointer rounded-md border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:h-9 sm:w-14"
      >
        <motion.span
          animate={flight}
          initial={{ rotate: IDLE_ANGLE }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <motion.span
            animate={flutter}
            style={{ transformPerspective: 500 }}
            className="flex"
          >
            <motion.span
              className="flex"
              animate={
                reduce || state !== "idle"
                  ? undefined
                  : { y: [0, -3, 0], rotate: [0, 2.5, 0] }
              }
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <SleighSvg
                flying={state !== "idle"}
                className="w-12 min-[420px]:w-[4.5rem] sm:w-20"
              />
            </motion.span>
          </motion.span>
        </motion.span>
      </motion.button>
    </div>
  );
}
