"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface OrbitMenuItem {
  label: string;
  icon: React.ReactNode;
}

export interface OrbitMenuProps {
  items: OrbitMenuItem[];
  /** Position of the item at the top of the ring. */
  index: number;
  onIndexChange: (index: number) => void;
  /** Runs when the middle is pressed. */
  onSelect: (item: OrbitMenuItem) => void;
  label: string;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

/** Turn the ring until the one you want is on top, then press the middle. */
export function OrbitMenu({ items, index, onIndexChange, onSelect, label, size = 256, className }: OrbitMenuProps) {
  const reduced = useReducedMotion();
  const step = 360 / items.length;
  const turn = useMotionValue(-index * step);
  const smooth = useSpring(turn, { stiffness: 320, damping: 32 });
  const back = useTransform(reduced ? turn : smooth, (v) => -v);
  const drag = React.useRef<{ from: number; at: number } | null>(null);
  const current = items[index];

  const spin = (to: number) => {
    const now = turn.get();
    const goal = -to * step;
    turn.set(now + ((((goal - now) % 360) + 540) % 360) - 180);
    onIndexChange(((to % items.length) + items.length) % items.length);
  };
  const angle = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI;
  };
  const near = () => ((Math.round(-turn.get() / step) % items.length) + items.length) % items.length;

  return (
    <div
      role="listbox"
      tabIndex={0}
      aria-label={label}
      data-slot="orbit-menu"
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (by) {
          e.preventDefault();
          spin(index + by);
        } else if (e.key === "Enter" && e.target === e.currentTarget && current) onSelect(current);
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { from: angle(e), at: turn.get() };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const moved = ((((angle(e) - d.from) % 360) + 540) % 360) - 180;
        turn.set(d.at + moved);
        d.at += moved;
        d.from += moved;
        if (near() !== index) onIndexChange(near());
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = null;
        spin(near());
      }}
      style={{ width: size, height: size }}
      className={cn("relative cursor-grab touch-none rounded-full bg-bg text-fg shadow-[var(--shadow-tactile-surface)] outline-none select-none focus-visible:shadow-[var(--focus-ring)] active:cursor-grabbing", className)}
    >
      <motion.div style={{ rotate: reduced ? turn : smooth }} className="absolute inset-0">
        {items.map((item, i) => (
          <span key={item.label} className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${i * step}deg)` }}>
            <span className="absolute top-2.5 left-1/2 -translate-x-1/2" style={{ rotate: `${-i * step}deg` }}>
              <motion.button
                type="button"
                role="option"
                tabIndex={-1}
                aria-label={item.label}
                aria-selected={i === index}
                style={{ rotate: back }}
                onClick={() => spin(i)}
                className={cn(
                  "pointer-events-auto grid size-13 cursor-pointer place-items-center rounded-full border-0 p-0 outline-none transition-[background-color,color] duration-200",
                  i === index ? "bg-brand text-white" : "bg-transparent text-muted-foreground hover:bg-accent hover:text-fg",
                )}
              >
                {item.icon}
              </motion.button>
            </span>
          </span>
        ))}
      </motion.div>
      <button
        type="button"
        onClick={() => current && onSelect(current)}
        className="absolute inset-[30%] grid cursor-pointer place-items-center rounded-full border-0 bg-accent p-0 text-sm font-medium text-fg outline-none transition-[scale,background-color] duration-150 hover:bg-line-strong focus-visible:shadow-[var(--focus-ring)] active:scale-95"
      >
        <Swap id={current?.label ?? ""}>{current?.label}</Swap>
      </button>
    </div>
  );
}
