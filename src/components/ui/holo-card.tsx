"use client";

import * as React from "react";
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from "motion/react";

import { cn } from "@/lib/utils";

export interface HoloCardProps {
  children: React.ReactNode;
  /** How far it tips, in degrees. */
  tilt?: number;
  /** How strong the foil is, 0 to 1. */
  foil?: number;
  className?: string;
}

/** Tip it with the pointer and colour runs across the foil. Let go and it settles. */
export function HoloCard({ children, tilt = 14, foil = 0.42, className }: HoloCardProps) {
  const reduced = useReducedMotion();
  const spring = { stiffness: 220, damping: 22, mass: 0.7 };
  // From -1 to 1. It rests a little off centre, so there is always some colour in it.
  const x = useSpring(-0.35, spring);
  const y = useSpring(-0.3, spring);
  const rotateY = useTransform(x, (v) => (reduced ? 0 : v * tilt));
  const rotateX = useTransform(y, (v) => (reduced ? 0 : -v * tilt));
  const px = useTransform(x, (v) => 50 + v * 50);
  const py = useTransform(y, (v) => 50 + v * 50);
  const drop = useTransform(x, (v) => -v * 14);
  const boxShadow = useMotionTemplate`${drop}px 26px 50px -18px rgb(10 10 20 / 0.5)`;
  const bands = useMotionTemplate`${px}% ${py}%`;
  const near = useMotionTemplate`radial-gradient(circle at ${px}% ${py}%, #000 12%, rgb(0 0 0 / 0.18) 78%)`;
  const shine = useMotionTemplate`radial-gradient(circle at ${px}% ${py}%, rgb(255 255 255 / 0.5), transparent 55%)`;
  return (
    <div data-slot="holo-card" className={cn("w-64 [perspective:900px]", className)}>
      <motion.div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          x.set(((e.clientX - r.left) / r.width) * 2 - 1);
          y.set(((e.clientY - r.top) / r.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          x.set(-0.35);
          y.set(-0.3);
        }}
        style={{ rotateX, rotateY, boxShadow }}
        className="relative isolate aspect-[5/7] touch-pan-y overflow-hidden rounded-[22px] bg-accent select-none"
      >
        {children}
        <motion.span
          aria-hidden="true"
          style={{ backgroundPosition: bands, opacity: foil, maskImage: near }}
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(115deg,#ff8fab_0%,#ffd08a_9%,#9be8b8_18%,#7fd6ff_27%,#b7a2fb_36%,#ff8fab_45%)] bg-[length:320%_320%] mix-blend-color-dodge"
        />
        <motion.span aria-hidden="true" style={{ backgroundImage: shine }} className="pointer-events-none absolute inset-0 mix-blend-soft-light" />
      </motion.div>
    </div>
  );
}
