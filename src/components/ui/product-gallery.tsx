"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface ProductGalleryProps {
  name: string;
  images: { src: string; alt: string }[];
  className?: string;
}

/** Press the picture to come closer, then move to look around. Arrows go to the next one. */
export function ProductGallery({ name, images, className }: ProductGalleryProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(0);
  const [way, setWay] = React.useState(1);
  const [near, setNear] = React.useState(false);
  const [spot, setSpot] = React.useState({ x: 50, y: 50 });
  const start = React.useRef<number | null>(null);
  const go = (to: number) => {
    const next = (to + images.length) % images.length;
    if (next === at) return;
    setWay(to > at ? 1 : -1);
    setNear(false);
    setAt(next);
  };
  const look = (e: React.PointerEvent | React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    setSpot({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
  };
  const image = images[at]!;
  return (
    <section data-slot="product-gallery" aria-label={`Pictures of ${name}`} className={cn("w-full max-w-sm", className)}>
      <button
        type="button"
        aria-label={near ? "Step back" : `Look closer: ${image.alt}`}
        aria-pressed={near}
        onClick={(e) => {
          look(e);
          setNear(!near);
        }}
        onPointerMove={(e) => near && e.pointerType === "mouse" && look(e)}
        onPointerLeave={() => setNear(false)}
        onTouchStart={(e) => (start.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const moved = (e.changedTouches[0]?.clientX ?? 0) - (start.current ?? 0);
          if (start.current !== null && Math.abs(moved) > 40) go(at + (moved < 0 ? 1 : -1));
          start.current = null;
        }}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (by) {
            e.preventDefault();
            go(at + by);
          }
          if (e.key === "Escape") setNear(false);
        }}
        className={cn("relative block aspect-square w-full touch-pan-y overflow-hidden rounded-3xl border-0 bg-accent p-0 outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:shadow-none focus-visible:after:shadow-[var(--focus-ring)]", near ? "cursor-zoom-out" : "cursor-zoom-in")}
      >
        <AnimatePresence initial={false} custom={way}>
          <motion.span
            key={at}
            custom={way}
            variants={{ in: (d: number) => ({ x: reduced ? 0 : `${d * 100}%`, opacity: reduced ? 0 : 1 }), out: (d: number) => ({ x: reduced ? 0 : `${d * -30}%`, opacity: 0 }) }}
            initial="in"
            animate={{ x: 0, opacity: 1 }}
            exit="out"
            transition={{ type: "spring", duration: 0.45, bounce: 0 }}
            className="absolute inset-0 block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              draggable={false}
              style={{ transformOrigin: `${spot.x}% ${spot.y}%` }}
              className={cn("size-full object-cover transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none", near && "scale-250")}
            />
          </motion.span>
        </AnimatePresence>
        <span aria-hidden="true" className={cn("absolute right-3 bottom-3 grid size-9 place-items-center rounded-2xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)] transition-opacity duration-200", near && "opacity-0")}>
          <MagnifyingGlassPlusIcon weight="bold" className="size-4" />
        </span>
      </button>
      <div role="group" aria-label="Choose a picture" className="mt-2 grid grid-cols-5 gap-2">
        {images.map((img, i) => (
          <button key={img.src} type="button" aria-label={img.alt} aria-current={i === at} onClick={() => go(i)} className="relative cursor-pointer overflow-hidden rounded-2xl border-0 bg-transparent p-0 outline-none transition-[scale] duration-150 active:scale-[0.95] focus-visible:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt="" draggable={false} className={cn("block aspect-square w-full object-cover transition-opacity duration-200", i === at ? "opacity-100" : "opacity-45 hover:opacity-80")} />
          </button>
        ))}
      </div>
    </section>
  );
}
