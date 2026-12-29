"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface SkyWatchProps {
  /** Minutes since midnight. */
  value: number;
  onValueChange: (value: number) => void;
  /** Minutes the time snaps to. */
  step?: number;
  /** Width of the case in pixels. */
  size?: number;
  /** Colour of the strap. */
  strap?: string;
  className?: string;
}

/** The colours of a day: from which minute, then the top of the sky, its middle, the horizon, the far hill and the near one. */
const DAY: [number, string, string, string, string, string][] = [
  [0, "#090d2b", "#171c4c", "#2b2c68", "#1c1f4d", "#11132f"],
  [270, "#10163f", "#3a3478", "#80508f", "#2c2b61", "#171a3d"],
  [360, "#3d4fa8", "#d17f93", "#ffc08a", "#7d6296", "#3f3f6d"],
  [480, "#2f7fdf", "#6fb4f3", "#ffe3bd", "#7fb39a", "#4a8a73"],
  [720, "#1f6fdd", "#4f9ff2", "#b5dcff", "#7cc295", "#449a6e"],
  [990, "#2b77dc", "#6aaef0", "#ffe2b0", "#86ba8b", "#4a8f6b"],
  [1110, "#4a479f", "#dd6f75", "#ffb067", "#80577f", "#473a63"],
  [1200, "#1a1f5a", "#573c85", "#bb6488", "#3a2f66", "#1f1d45"],
  [1320, "#0b1033", "#1c2055", "#34336f", "#20234f", "#121533"],
  [1440, "#090d2b", "#171c4c", "#2b2c68", "#1c1f4d", "#11132f"],
];
const STARS = [[18, 20], [44, 96], [30, 62], [62, 118], [83, 24], [104, 106], [122, 16], [139, 84], [158, 40], [167, 104], [12, 116], [96, 88]];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (a: string, b: string, k: number) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i]! - v) * k)).join(" ")})`;
const lightAt = (minute: number) => {
  const i = Math.max(1, DAY.findIndex(([at]) => at > minute));
  const [[from, ...a], [to, ...b]] = [DAY[i - 1]!, DAY[i]!];
  return a.map((color, n) => blend(color, b[n]!, (minute - from) / (to - from)));
};
const wrap = (n: number) => ((n % 1440) + 1440) % 1440;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const pad = (n: number) => String(n).padStart(2, "0");
const partOf = (hour: number) => (hour < 5 || hour > 21 ? "Night" : hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening");
/** Where the sun or the moon stands. `k` runs from 0, when it rises, to 1, when it sets. */
const inTheSky = (k: number) => `translate(${(-18 + 220 * k).toFixed(2)} ${(180 - Math.sin(Math.PI * k) * 74).toFixed(2)})`;

/** One digit that rolls to the next number. */
function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.65em] overflow-hidden leading-none">
      <span className="absolute inset-x-0 top-0 flex flex-col text-center transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none" style={{ transform: `translateY(-${value * 10}%)` }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[1em]">{i}</span>
        ))}
      </span>
    </span>
  );
}

/** Pull the sun across the sky to set the time, or turn the crown. */
export function SkyWatch({ value, onValueChange, step = 5, size = 204, strap = "#b4b7f8", className }: SkyWatchProps) {
  // While it is held the sky follows the finger, and the time snaps to the next step.
  const [held, setHeld] = React.useState<{ at: number; from: number; now: number } | null>(null);
  const now = held?.now ?? value;
  const [top, middle, horizon, far, near] = lightAt(now);
  const night = clamp(Math.max((390 - now) / 90, (now - 1080) / 90));
  const [hour, minute] = [Math.floor(value / 60), value % 60];
  const slow = !held && "transition-[transform,opacity] duration-300 motion-reduce:transition-none";

  /** Dragging with a pointer. `reach` turns a distance into minutes. */
  const drag = (reach: (e: React.PointerEvent<HTMLElement>) => number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setHeld({ at: reach(e), from: value, now: value });
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!held) return;
      const next = wrap(held.from + reach(e) - held.at);
      setHeld({ ...held, now: next });
      const snapped = wrap(Math.round(next / step) * step);
      if (snapped !== value) onValueChange(snapped);
    },
    onPointerUp: () => setHeld(null),
    onPointerCancel: () => setHeld(null),
  });

  return (
    <div data-slot="sky-watch" style={{ fontSize: size / 20.4 }} className={cn("inline-flex flex-col items-center select-none", className)}>
      <Strap color={strap} />
      <div className="relative z-10 rounded-[5.8em] bg-[linear-gradient(135deg,#fafafc,#a6a8b6_38%,#f1f1f5_55%,#8b8d9d)] p-[0.5em] shadow-[0_18px_34px_-12px_rgb(20_20_50/.45),0_3px_8px_rgb(20_20_50/.16)]">
        {/* The crown. Its ridges run along while it is turned. */}
        <div
          {...drag((e) => (-e.clientY / 5) * step)}
          aria-hidden="true"
          className="absolute top-[5.8em] -right-[0.9em] h-[4.2em] w-[1.1em] cursor-ns-resize touch-none rounded-r-[0.5em] rounded-l-[2em] bg-[repeating-linear-gradient(180deg,#74768a_0_1.5px,#d5d6e0_1.5px_4px)] shadow-[inset_-3px_0_4px_rgb(20_20_50/.35),inset_2px_0_3px_rgb(20_20_50/.3)] before:absolute before:-inset-3"
          style={{ backgroundPositionY: `${(-now / step) * 1.5}px` }}
        />
        <div className="rounded-[5.3em] bg-[#08080c] p-[0.6em]">
          <div
            {...drag((e) => (e.clientX / e.currentTarget.clientWidth) * 720)}
            className="relative h-[22.4em] w-[18.2em] cursor-grab touch-pan-y overflow-hidden rounded-[4.7em] text-white active:cursor-grabbing"
            style={{ background: `linear-gradient(${top}, ${middle} 55%, ${horizon} 82%)` }}
          >
            <svg viewBox="0 0 184 224" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
              <g fill="#fff" className={cn(slow)} style={{ opacity: night }}>
                {STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 0.8 : 1.3} opacity={i % 2 ? 0.65 : 1} />)}
              </g>
              <g transform={inTheSky((now - 360) / 720)} style={{ opacity: now > 330 && now < 1110 ? 1 : 0 }}>
                <circle r="24" fill="#fff3c4" opacity=".22" />
                <circle r="15" fill="#ffd36b" />
                <circle cx="-3" cy="-3" r="11" fill="#ffe39a" />
              </g>
              <g transform={inTheSky(wrap(now - 1080) / 720)} style={{ opacity: now < 390 || now > 1050 ? 1 : 0 }}>
                <circle r="13" fill="#f4f1e6" />
                <g fill="#d9d4c5"><circle cx="-4" cy="-3" r="3" /><circle cx="5" cy="3" r="2.2" /><circle cx="-1" cy="7" r="1.6" /></g>
              </g>
              <g fill="#fff" opacity={(0.85 - night * 0.72).toFixed(2)}>
                <path d="M0 8a5 5 0 0 1 5-5 8 8 0 0 1 15-1 6 6 0 0 1 9 6Z" transform={`translate(${(20 + now * 0.03).toFixed(2)} 128)`} />
                <path d="M0 6a4 4 0 0 1 4-4 6 6 0 0 1 11-1 5 5 0 0 1 7 5Z" transform={`translate(${(150 - now * 0.045).toFixed(2)} 142)`} />
              </g>
              <path fill={far} d="M0 178C26 160 54 152 86 162S150 180 184 158V224H0Z" />
              <g transform="translate(120 168)">
                <path d="M2 9h18v13H2z" fill={blend("#f3efe6", "#4a4b78", night)} />
                <path d="M-1 10 11 0l12 10Z" fill={blend("#d9694f", "#33345f", night)} />
                <path d="M8 13h6v5H8z" fill={night > 0.35 ? "#ffd27a" : "#7c93ad"} />
              </g>
              <path fill={near} d="M0 198C40 178 78 184 116 188S166 192 184 182V224H0Z" />
              <g fill="#0c1b2c" opacity=".34"><path d="m26 196 7-20 7 20Z" /><path d="m39 194 5-15 5 15Z" /></g>
            </svg>
            <div className="absolute inset-x-0 top-[2em] flex flex-col items-center gap-[0.5em]">
              <span className="text-[1.25em] leading-none font-medium text-white/85">{partOf(hour)}</span>
              <div className="flex items-center text-[5.3em] leading-none font-semibold">
                {[hour, minute].map((n, i) => (
                  <React.Fragment key={i}>
                    {i ? <span aria-hidden="true" className="-mt-[0.12em] w-[0.24em] text-center">:</span> : null}
                    <button
                      type="button"
                      role="spinbutton"
                      aria-label={i ? "Minute" : "Hour"}
                      aria-valuenow={n}
                      aria-valuemin={0}
                      aria-valuemax={i ? 59 : 23}
                      onKeyDown={(e) => {
                        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
                        if (!by) return;
                        e.preventDefault();
                        onValueChange(wrap(value + by * (i ? step : 60)));
                      }}
                      className="flex cursor-[inherit] rounded-[0.14em] border-0 bg-transparent p-0 text-white outline-none focus-visible:bg-white/20"
                    >
                      {[...pad(n)].map((d, k) => <Digit key={k} value={Number(d)} />)}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>
            {/* The glass. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(118deg,rgb(255_255_255/.2),rgb(255_255_255/.05)_30%,transparent_30.3%)] shadow-[inset_0_0_0_1px_rgb(255_255_255/.08)]" />
          </div>
        </div>
      </div>
      <Strap color={strap} below />
    </div>
  );
}

/** Half of the strap. It bends away from you, so it gets narrower and darker. */
function Strap({ color, below }: { color: string; below?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("h-[6.4em] w-[15em]", below ? "-mt-[0.8em] origin-top rounded-b-[2.6em]" : "-mb-[0.8em] origin-bottom rounded-t-[2.6em]")}
      style={{
        transform: `perspective(30em) rotateX(${below ? -42 : 42}deg)`,
        background: `linear-gradient(${below ? 0 : 180}deg, rgb(20 20 50 / .5), rgb(20 20 50 / .08) 45%, rgb(20 20 50 / .22)), linear-gradient(90deg, rgb(20 20 50 / .22), transparent 14% 86%, rgb(20 20 50 / .22)), ${color}`,
      }}
    />
  );
}
