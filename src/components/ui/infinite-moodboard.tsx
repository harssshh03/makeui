"use client";

import * as React from "react";
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";

import { cn } from "@/lib/utils";

export interface MoodTile {
  id: string;
  src: string;
  alt: string;
}

export interface InfiniteMoodboardProps {
  tiles: MoodTile[];
  /** Width of one column in pixels. */
  column?: number;
  /** Pixels per second it wanders by itself. Zero keeps it still. */
  drift?: number;
  /** Called when a tile is clicked and not dragged. */
  onPick?: (tile: MoodTile) => void;
  className?: string;
}

const TALL = [1.28, 0.82, 1.05, 1.4, 0.95];
const wrap = (v: number, size: number) => ((v % size) + size) % size;

function Tile({ tile, x, y, left, top, w, h, across, down, onPick }: { tile: MoodTile; x: MotionValue<number>; y: MotionValue<number>; left: number; top: number; w: number; h: number; across: number; down: number; onPick: () => void }) {
  const tx = useTransform(x, (v) => wrap(left + v + w, across) - w);
  const ty = useTransform(y, (v) => wrap(top + v + h, down) - h);
  return (
    <motion.div role="img" aria-label={tile.alt} onClick={onPick} style={{ x: tx, y: ty, width: w, height: h, backgroundImage: `url(${tile.src})` }} className="absolute top-0 left-0 rounded-2xl bg-accent bg-cover bg-center" />
  );
}

/** Tiles that leave on one side come back on the other. Throw it and it glides to a stop. */
export function InfiniteMoodboard({ tiles, column = 148, drift = 14, onPick, className }: InfiniteMoodboardProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const busy = React.useRef(false);
  const dragged = React.useRef(false);
  const [area, setArea] = React.useState({ w: 448, h: 340 });
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useAnimationFrame((_, delta) => {
    if (!seen || busy.current || reduced || !drift) return;
    const by = (Math.min(delta, 50) / 1000) * drift;
    x.set(x.get() - by);
    y.set(y.get() - by * 0.6);
  });
  const gap = 10;
  const step = column + gap;
  const columns = Math.ceil(area.w / step) + 1;
  const wall = Array.from({ length: columns }, (_, c) => {
    const list: { tile: MoodTile; top: number; h: number }[] = [];
    let top = 0;
    for (let r = 0; r < 3 || top < area.h + column * 1.4 + gap; r++) {
      const h = Math.round(column * TALL[(c * 2 + r) % TALL.length]!);
      list.push({ tile: tiles[(c * 5 + r) % tiles.length]!, top, h });
      top += h + gap;
    }
    return { list, down: top };
  });
  const nudge = (dx: number, dy: number) => {
    busy.current = true;
    const move = reduced ? { duration: 0 } : { type: "spring" as const, duration: 0.5, bounce: 0 };
    animate(x, x.get() + dx, move);
    animate(y, y.get() + dy, move);
  };
  return (
    <motion.div
      ref={box}
      data-slot="infinite-moodboard"
      role="group"
      tabIndex={0}
      aria-label="Moodboard. Drag it or use the arrow keys."
      onPointerEnter={() => (busy.current = true)}
      onPointerLeave={() => (busy.current = false)}
      onPointerDown={() => {
        busy.current = true;
        dragged.current = false;
        x.stop();
        y.stop();
      }}
      onPan={(_, info) => {
        dragged.current = true;
        x.set(x.get() + info.delta.x);
        y.set(y.get() + info.delta.y);
      }}
      onPanEnd={(_, info) => {
        if (reduced) return;
        animate(x, x.get(), { type: "inertia", velocity: info.velocity.x, power: 0.5, timeConstant: 260 });
        animate(y, y.get(), { type: "inertia", velocity: info.velocity.y, power: 0.5, timeConstant: 260 });
      }}
      onKeyDown={(e) => {
        const by = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
        if (!by) return;
        e.preventDefault();
        nudge(by[0]! * step, by[1]! * step);
      }}
      className={cn("relative h-85 w-full max-w-lg cursor-grab touch-none overflow-hidden rounded-3xl bg-bg outline-none select-none focus-visible:brightness-95 active:cursor-grabbing", className)}
    >
      {wall.flatMap(({ list, down }, c) =>
        list.map(({ tile, top, h }, r) => (
          <Tile key={`${c}-${r}`} tile={tile} x={x} y={y} left={c * step} top={top} w={column} h={h} across={columns * step} down={down} onPick={() => !dragged.current && onPick?.(tile)} />
        )),
      )}
    </motion.div>
  );
}
