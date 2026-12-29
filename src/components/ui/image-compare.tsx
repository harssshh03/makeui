"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface ImageCompareProps {
  before: React.ReactNode;
  after: React.ReactNode;
  /** Words in the corners. */
  labels?: [string, string];
  /** Where the handle starts, 0 to 100. */
  start?: number;
  className?: string;
}

/** Pull the handle, or click where you want it. Double click puts it back in the middle. */
export function ImageCompare({ before, after, labels = ["Before", "After"], start = 50, className }: ImageCompareProps) {
  const reduced = useReducedMotion();
  const at = useMotionValue(start);
  const [value, setValue] = React.useState(start);
  const [held, setHeld] = React.useState(false);
  const clip = useTransform(at, (v) => `inset(0 0 0 ${v}%)`);
  const left = useTransform(at, (v) => `${v}%`);
  const first = useTransform(at, [8, 26], [0, 1]);
  const second = useTransform(at, [74, 92], [1, 0]);
  const go = (to: number, smooth = true) => {
    const next = Math.max(0, Math.min(100, to));
    setValue(Math.round(next));
    if (smooth && !reduced) animate(at, next, { type: "spring", duration: 0.45, bounce: 0.1 });
    else at.jump(next);
  };
  const point = (e: React.PointerEvent, smooth: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    go(((e.clientX - r.left) / r.width) * 100, smooth);
  };
  const word = "absolute bottom-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md";
  return (
    <div
      data-slot="image-compare"
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld(true);
        point(e, true);
      }}
      onPointerMove={(e) => held && point(e, false)}
      onPointerUp={() => setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      onDoubleClick={() => go(50)}
      className={cn("relative w-full max-w-md cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-accent select-none", className)}
    >
      {before}
      <motion.div style={{ clipPath: clip }} className="absolute inset-0">
        {after}
      </motion.div>
      <motion.span aria-hidden="true" style={{ opacity: first }} className={cn(word, "left-3")}>
        {labels[0]}
      </motion.span>
      <motion.span aria-hidden="true" style={{ opacity: second }} className={cn(word, "right-3")}>
        {labels[1]}
      </motion.span>
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={`${labels[0]} and ${labels[1]}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}% ${labels[0]}`}
        onKeyDown={(e) => {
          const to = { ArrowRight: value + 5, ArrowLeft: value - 5, Home: 0, End: 100 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          go(to);
        }}
        style={{ left }}
        className="group/handle absolute inset-y-0 grid w-0 place-items-center outline-none"
      >
        <span className="absolute inset-y-0 w-0.5 bg-white" />
        <span className={cn("absolute flex h-9 w-11 items-center justify-between rounded-full bg-white px-2 text-[#1b1b1f] shadow-[0_2px_10px_rgb(0_0_0/0.28)] transition-[scale,background-color,color] duration-200 ease-[cubic-bezier(.2,0,0,1)] group-focus-visible/handle:bg-brand group-focus-visible/handle:text-white motion-reduce:transition-none", held && "scale-90")}>
          <CaretLeftIcon weight="bold" className="size-3" />
          <CaretRightIcon weight="bold" className="size-3" />
        </span>
      </motion.div>
    </div>
  );
}
