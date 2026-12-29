"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface GlassMagnifierProps {
  /** A large picture. The lens shows the same file, so it needs the pixels. */
  src: string;
  alt: string;
  /** How much closer the lens looks. */
  zoom?: number;
  /** Width of the lens in pixels. */
  size?: number;
  /** Where the lens lies at first, 0 to 1 from the left and the top. */
  start?: [number, number];
  className?: string;
}

/** A thick lens on a picture. The edge bends a little less than the middle, as glass does. */
export function GlassMagnifier({ src, alt, zoom = 2.6, size = 148, start = [0.5, 0.5], className }: GlassMagnifierProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [place, setPlace] = React.useState({ x: start[0], y: start[1] });
  const [held, setHeld] = React.useState(false);
  const [area, setArea] = React.useState({ w: 0, h: 0 });
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const to = (x: number, y: number) => setPlace({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });
  const follow = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    to((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  const look = (z: number) => ({
    backgroundImage: `url(${src})`,
    backgroundSize: `${area.w * z}px ${area.h * z}px`,
    backgroundPosition: `${size / 2 - place.x * area.w * z}px ${size / 2 - place.y * area.h * z}px`,
  });
  return (
    <div
      ref={box}
      data-slot="glass-magnifier"
      role="group"
      tabIndex={0}
      aria-label={`${alt}. Move the lens with the arrow keys.`}
      onPointerMove={(e) => {
        setHeld(true);
        follow(e);
      }}
      onPointerDown={follow}
      onPointerLeave={() => setHeld(false)}
      onKeyDown={(e) => {
        const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
        if (!by) return;
        e.preventDefault();
        to(place.x + by[0]! * 0.04, place.y + by[1]! * 0.04);
      }}
      className={cn("group/lens relative w-full max-w-md cursor-none touch-none rounded-3xl outline-none select-none", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} className="block h-auto w-full rounded-3xl" />
      {area.w ? (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ scale: held && !reduced ? 1.06 : 1 }}
          transition={{ type: "spring", duration: 0.4, bounce: 0.25 }}
          style={{ width: size, height: size, left: place.x * area.w - size / 2, top: place.y * area.h - size / 2 }}
          className="pointer-events-none absolute overflow-hidden rounded-full shadow-[0_3px_8px_rgb(0_0_0/0.22),0_18px_40px_-8px_rgb(0_0_0/0.5)] group-focus-visible/lens:brightness-110"
        >
          <span style={look(zoom * 0.72)} className="absolute inset-0" />
          <span style={look(zoom)} className="absolute inset-0 [mask-image:radial-gradient(circle_closest-side,#000_84%,transparent_93%)]" />
          <span className="absolute inset-0 bg-[linear-gradient(160deg,rgb(255_255_255/0.28),transparent_34%,transparent_72%,rgb(0_0_0/0.16))]" />
        </motion.span>
      ) : null}
    </div>
  );
}
