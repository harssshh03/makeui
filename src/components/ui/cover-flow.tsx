"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Cover {
  id: string;
  title: string;
  /** Quiet second line under the title. */
  note?: string;
  src: string;
}

export interface CoverFlowProps {
  covers: Cover[];
  /** What the row holds, read out loud. */
  label: string;
  /** Where to start. */
  start?: number;
  /** Called when another cover comes to the front. */
  onChange?: (index: number) => void;
  /** Width of one cover in pixels. */
  size?: number;
  className?: string;
}

function Sleeve({ cover, i, pos, size, on, id, onPick }: { cover: Cover; i: number; pos: MotionValue<number>; size: number; on: boolean; id: string; onPick: () => void }) {
  const transform = useTransform(pos, (p) => {
    const off = i - p;
    const near = Math.max(-1, Math.min(1, off));
    const x = near * size * 0.66 + (off - near) * size * 0.32;
    return `translateX(${x.toFixed(2)}px) translateZ(${(-Math.abs(near) * size * 0.5).toFixed(2)}px) rotateY(${(-near * 54).toFixed(2)}deg)`;
  });
  const zIndex = useTransform(pos, (p) => 100 - Math.round(Math.abs(i - p) * 10));
  const opacity = useTransform(pos, (p) => Math.max(0, Math.min(1, 3.4 - Math.abs(i - p))));
  return (
    <motion.div
      id={id}
      role="option"
      aria-selected={on}
      aria-label={cover.title}
      onClick={onPick}
      style={{ transform, zIndex, opacity, width: size, height: size, marginLeft: -size / 2, backgroundImage: `url(${cover.src})` }}
      className="absolute top-0 left-1/2 rounded-2xl bg-accent bg-cover bg-center shadow-[var(--shadow-tactile-raised)]"
    />
  );
}

/** Drag, click or use the arrow keys. The cover in front lies flat, the others turn to look at it. */
export function CoverFlow({ covers, label, start = 0, onChange, size = 184, className }: CoverFlowProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const pos = useMotionValue(start);
  const [at, setAt] = React.useState(start);
  const from = React.useRef(0);
  const dragged = React.useRef(false);
  const last = covers.length - 1;
  const go = (to: number) => {
    const next = Math.max(0, Math.min(last, to));
    if (next !== at) onChange?.(next);
    setAt(next);
    animate(pos, next, reduced ? { duration: 0 } : { type: "spring", duration: 0.55, bounce: 0.12 });
  };
  return (
    <section data-slot="cover-flow" className={cn("w-full text-center text-sm text-fg", className)}>
      <motion.div
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-orientation="horizontal"
        aria-activedescendant={`${id}-${at}`}
        onKeyDown={(e) => {
          const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          go(to);
        }}
        onPointerDown={() => (dragged.current = false)}
        onPanStart={() => {
          pos.stop();
          from.current = pos.get();
          dragged.current = true;
        }}
        onPan={(_, info) => pos.set(Math.max(-0.4, Math.min(last + 0.4, from.current - info.offset.x / (size * 0.6))))}
        onPanEnd={(_, info) => go(Math.round(pos.get() - info.velocity.x / (size * 6)))}
        style={{ height: size + 44, perspective: size * 4 }}
        className="relative cursor-grab touch-pan-y overflow-hidden rounded-3xl pt-4 outline-none select-none [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] focus-visible:bg-brand/8 active:cursor-grabbing"
      >
        <div className="relative [transform-style:preserve-3d]">
          {covers.map((c, i) => (
            <Sleeve key={c.id} id={`${id}-${i}`} cover={c} i={i} pos={pos} size={size} on={i === at} onPick={() => !dragged.current && go(i)} />
          ))}
        </div>
      </motion.div>
      <p aria-live="polite" className="m-0">
        <Swap id={at}>
          <span>
            <b className="block text-[15px] font-semibold tracking-[-0.01em]">{covers[at]?.title}</b>
            <span className="block text-[13px] text-muted-foreground">{covers[at]?.note}</span>
          </span>
        </Swap>
      </p>
    </section>
  );
}
