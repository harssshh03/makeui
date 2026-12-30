"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { Btn, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PrizeWheelProps {
  prizes: string[];
  /** Called when the wheel stands still. */
  onStop?: (prize: string, index: number) => void;
  className?: string;
}

const SIZE = 280;
const FILLS = ["var(--chart-1)", "color-mix(in srgb, var(--chart-1) 24%, var(--bg))", "var(--chart-2)", "color-mix(in srgb, var(--chart-2) 24%, var(--bg))", "var(--chart-3)", "color-mix(in srgb, var(--chart-3) 24%, var(--bg))"];

/** Grab the rim and let go while it moves. It keeps the speed of your hand and slows down by itself. */
export function PrizeWheel({ prizes, onStop, className }: PrizeWheelProps) {
  const reduced = useReducedMotion();
  const wheel = React.useRef<SVGGElement>(null);
  const flap = React.useRef<HTMLSpanElement>(null);
  const sim = React.useRef({ angle: 0, speed: 0, frame: 0, last: 0, held: false, from: 0, tick: 0 });
  const [won, setWon] = React.useState<number | null>(null);
  const [busy, setBusy] = React.useState(false);
  const n = prizes.length;
  const slice = 360 / n;

  React.useEffect(() => {
    const s = sim.current;
    return () => cancelAnimationFrame(s.frame);
  }, []);

  const draw = () => {
    const s = sim.current;
    wheel.current?.setAttribute("transform", `rotate(${s.angle.toFixed(2)})`);
    // The flap bends a little each time a peg passes under it.
    const part = (((s.angle % slice) + slice) % slice) / slice;
    const lean = Math.min(1, Math.abs(s.speed) / 260) * Math.sign(s.speed);
    if (flap.current) flap.current.style.transform = `rotate(${(-lean * 26 * (1 - part)).toFixed(1)}deg)`;
  };
  const stop = () => {
    const s = sim.current;
    const at = Math.floor(((((-s.angle % 360) + 360) % 360) / slice) % n);
    setWon(at);
    setBusy(false);
    onStop?.(prizes[at]!, at);
  };
  const run = (speed: number) => {
    const s = sim.current;
    cancelAnimationFrame(s.frame);
    if (reduced) {
      s.angle += speed;
      s.speed = 0;
      draw();
      return stop();
    }
    s.speed = speed;
    s.last = performance.now();
    setBusy(true);
    setWon(null);
    const step = (now: number) => {
      const dt = Math.min(0.04, (now - s.last) / 1000);
      s.last = now;
      s.speed *= Math.exp(-0.62 * dt);
      s.speed -= Math.sign(s.speed) * Math.min(Math.abs(s.speed), 22 * dt);
      s.angle += s.speed * dt;
      draw();
      if (Math.abs(s.speed) > 0.5) s.frame = requestAnimationFrame(step);
      else stop();
    };
    s.frame = requestAnimationFrame(step);
  };
  const angleAt = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  const spot = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  };

  return (
    <div data-slot="prize-wheel" className={cn("flex w-full max-w-xs flex-col items-center gap-5 text-sm text-fg select-none", className)}>
      <div className="relative">
        <span ref={flap} aria-hidden="true" className="absolute -top-2 left-1/2 z-10 -ml-2.5 h-8 w-5 origin-[50%_30%] [filter:drop-shadow(0_0_1px_rgb(20_20_32/.45))_drop-shadow(0_2px_3px_rgb(20_20_32/.3))]">
          <span className="block size-full bg-key bg-(image:--texture) [clip-path:path('M10_32C6_22_0_17_0_10A10_10_0_0_1_20_10C20_17_14_22_10_32Z')]" />
        </span>
        <svg
          viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`}
          aria-hidden="true"
          onPointerDown={(e) => {
            const s = sim.current;
            cancelAnimationFrame(s.frame);
            e.currentTarget.setPointerCapture(e.pointerId);
            Object.assign(s, { held: true, speed: 0, from: angleAt(e), last: performance.now() });
            setWon(null);
          }}
          onPointerMove={(e) => {
            const s = sim.current;
            if (!s.held) return;
            const now = angleAt(e);
            const by = ((now - s.from + 540) % 360) - 180;
            const dt = Math.max(0.008, (performance.now() - s.last) / 1000);
            s.angle += by;
            s.speed = s.speed * 0.6 + (by / dt) * 0.4;
            s.from = now;
            s.last = performance.now();
            draw();
          }}
          onPointerUp={() => {
            const s = sim.current;
            if (!s.held) return;
            s.held = false;
            // Held still before letting go means no spin.
            if (performance.now() - s.last > 90) s.speed = 0;
            if (Math.abs(s.speed) > 40) run(Math.max(-1500, Math.min(1500, s.speed)));
          }}
          onPointerCancel={() => (sim.current.held = false)}
          className="block size-70 cursor-grab touch-none rounded-full shadow-[var(--shadow-tactile-raised)] active:cursor-grabbing"
        >
          <g ref={wheel}>
            {prizes.map((p, i) => {
              const [a, b] = [i * slice, (i + 1) * slice];
              const dark = i % 2 === 0;
              return (
                <g key={p + i} className="transition-opacity duration-300" opacity={won === null || won === i ? 1 : 0.35}>
                  <path d={`M0 0L${spot(a, SIZE / 2)}A${SIZE / 2} ${SIZE / 2} 0 0 1 ${spot(b, SIZE / 2)}Z`} fill={FILLS[i % FILLS.length]} />
                  <g transform={`rotate(${a + slice / 2 - 90})`}>
                    <text x={SIZE / 2 - 16} dy="0.36em" textAnchor="end" className={cn("text-[13px] font-semibold", dark ? "fill-white" : "fill-fg")}>
                      {p}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
          <circle r="21" fill="var(--bg)" />
        </svg>
      </div>
      <div className="flex h-9 items-center gap-3">
        <p aria-live="polite" className="m-0 text-base font-medium">
          <Swap id={won ?? (busy ? "busy" : "rest")}>{won !== null ? prizes[won] : busy ? "Round it goes" : "Give it a flick"}</Swap>
        </p>
        <Btn size="sm" disabled={busy} onClick={() => run(620 + Math.random() * 500)}>
          Spin
        </Btn>
      </div>
    </div>
  );
}
