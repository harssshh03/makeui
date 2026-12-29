"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from "@phosphor-icons/react";

import { Btn, Panel, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface NowPlayingProps {
  title: string;
  by: string;
  cover: string;
  /** Length in seconds. */
  length: number;
  /** Where it is now, in seconds. */
  at: number;
  /** Called while the line is dragged. */
  onAtChange: (at: number) => void;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onBefore?: () => void;
  onNext?: () => void;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The played part of the line ripples while there is music and lies flat when there is not. */
function Line({ share, playing, held }: { share: number; playing: boolean; held: boolean }) {
  const reduced = useReducedMotion();
  const svg = React.useRef<SVGSVGElement>(null);
  const path = React.useRef<SVGPathElement>(null);
  const now = React.useRef({ share, high: 0, phase: 0, w: 0 });
  const wavy = playing && !held && !reduced;
  React.useEffect(() => {
    now.current.share = share;
  }, [share]);
  React.useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const draw = (stamp: number) => {
      const s = now.current;
      const dt = Math.min(0.05, Math.max(0, (stamp - last) / 1000));
      last = stamp;
      s.high += ((wavy ? 3.2 : 0) - s.high) * (1 - Math.exp(-dt * 9));
      s.phase += dt * 5;
      s.w = svg.current?.clientWidth ?? 0;
      const end = s.share * s.w;
      let d = "";
      for (let x = 0; x <= end; x += 2) {
        // It comes to rest at both ends, so it meets the knob.
        const soft = Math.min(1, x / 14, (end - x) / 14);
        d += `${x ? "L" : "M"}${x.toFixed(1)} ${(10 + Math.sin(x / 5.4 - s.phase) * s.high * Math.max(0, soft)).toFixed(2)}`;
      }
      path.current?.setAttribute("d", d || "M0 10");
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [wavy]);
  return (
    <svg ref={svg} aria-hidden="true" className="absolute inset-0 h-5 w-full overflow-visible" fill="none" strokeWidth="4" strokeLinecap="round">
      <line x1={`${share * 100}%`} x2="100%" y1="10" y2="10" className="stroke-accent" />
      <path ref={path} className="stroke-brand" />
    </svg>
  );
}

/** Cover, song and one line you can grab anywhere. */
export function NowPlaying({ title, by, cover, length, at, onAtChange, playing, onPlayingChange, onBefore, onNext, className }: NowPlayingProps) {
  const [held, setHeld] = React.useState(false);
  const share = Math.min(1, Math.max(0, at / length));
  const to = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    onAtChange(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * length);
  };
  return (
    <Panel data-slot="now-playing" className={cn("max-w-sm p-4", className)}>
      <div className="flex items-center gap-4">
        <span className="relative size-18 shrink-0 overflow-hidden rounded-2xl bg-accent">
          <AnimatePresence initial={false}>
            <motion.span key={cover} aria-hidden="true" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ backgroundImage: `url(${cover})` }} className="absolute inset-0 bg-cover bg-center" />
          </AnimatePresence>
        </span>
        <span className="min-w-0 flex-1">
          <Swap id={title} className="max-w-full">
            <span className="min-w-0">
              <b className="block truncate text-base leading-snug font-semibold tracking-[-0.01em]">{title}</b>
              <span className="block truncate text-[13px] text-muted-foreground">{by}</span>
            </span>
          </Swap>
        </span>
        <Btn size="icon" tone="solid" aria-label={playing ? "Pause" : "Play"} onClick={() => onPlayingChange(!playing)} className="size-11 rounded-full">
          <Swap id={playing ? "pause" : "play"}>{playing ? <PauseIcon weight="fill" className="size-4.5" /> : <PlayIcon weight="fill" className="size-4.5" />}</Swap>
        </Btn>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Place in the song"
        aria-valuemin={0}
        aria-valuemax={Math.round(length)}
        aria-valuenow={Math.round(at)}
        aria-valuetext={`${clock(at)} of ${clock(length)}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          to(e);
        }}
        onPointerMove={(e) => held && to(e)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => {
          const by5 = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
          if (!by5) return;
          e.preventDefault();
          onAtChange(Math.max(0, Math.min(length, at + by5)));
        }}
        className="group/line relative mt-4 h-5 cursor-pointer touch-none outline-none before:absolute before:-inset-y-2 before:inset-x-0"
      >
        <Line share={share} playing={playing} held={held} />
        <span style={{ left: `${share * 100}%` }} className={cn("absolute top-0.5 h-4 w-1.5 -translate-x-1/2 rounded-full bg-brand transition-[scale] duration-200 group-focus-visible/line:scale-x-200", held && "scale-y-125")} />
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span className="w-10">{clock(at)}</span>
        <span className="flex gap-1">
          {onBefore ? (
            <Btn size="icon" tone="quiet" aria-label="Song before" onClick={onBefore}>
              <SkipBackIcon weight="fill" className="size-4" />
            </Btn>
          ) : null}
          {onNext ? (
            <Btn size="icon" tone="quiet" aria-label="Next song" onClick={onNext}>
              <SkipForwardIcon weight="fill" className="size-4" />
            </Btn>
          ) : null}
        </span>
        <span className="w-10 text-right">{clock(length)}</span>
      </div>
    </Panel>
  );
}
