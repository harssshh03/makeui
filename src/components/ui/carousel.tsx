"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CarouselProps {
  label: string;
  slides: { id: string; name: string; content: React.ReactNode }[];
  /** Width of one slide, as a part of the whole. 0.78 lets the neighbours peek in. */
  share?: number;
  className?: string;
}

/** Real scrolling, so fingers, wheels and trackpads all feel right. The neighbours sit a little lower. */
export function Carousel({ label, slides, share = 0.74, className }: CarouselProps) {
  const reduced = useReducedMotion();
  const rail = React.useRef<HTMLDivElement>(null);
  const [at, setAt] = React.useState(0);
  const grab = React.useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const update = () => {
    const el = rail.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    [...el.children].forEach((child, i) => {
      const c = child as HTMLElement;
      const off = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth;
      if (Math.abs(off) < 0.5) best = i;
      const inner = c.firstElementChild as HTMLElement | null;
      if (inner && !reduced) {
        const far = Math.min(1, Math.abs(off));
        inner.style.transform = `scale(${1 - far * 0.09}) rotate(${Math.max(-1, Math.min(1, off)) * 1.6}deg)`;
        inner.style.opacity = String(1 - far * 0.45);
      }
    });
    setAt(best);
  };
  React.useLayoutEffect(update);
  const go = (i: number) => {
    const el = rail.current;
    const child = el?.children[Math.max(0, Math.min(slides.length - 1, i))] as HTMLElement | undefined;
    if (el && child) el.scrollTo({ left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  };
  const letGo = () => {
    const el = rail.current;
    const g = grab.current;
    grab.current = null;
    if (!el || !g) return;
    el.style.cursor = "";
    if (g.moved) {
      const by = el.scrollLeft - g.left;
      go(Math.abs(by) > 40 ? at + (Math.sign(by) * (Math.round(Math.abs(by) / (el.clientWidth * share)) === 0 ? 1 : 0)) : at);
    }
    setTimeout(() => (el.style.scrollSnapType = ""), 420);
  };
  return (
    <section data-slot="carousel" aria-roledescription="carousel" aria-label={label} className={cn("w-full max-w-md text-sm text-fg", className)}>
      <div
        ref={rail}
        tabIndex={0}
        aria-label={`${label}, slide ${at + 1} of ${slides.length}`}
        onScroll={update}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          go(at + by);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button) return;
          grab.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const g = grab.current;
          if (!g) return;
          const by = e.clientX - g.x;
          if (!g.moved && Math.abs(by) > 4) {
            g.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.style.scrollSnapType = "none";
            e.currentTarget.style.cursor = "grabbing";
          }
          if (g.moved) e.currentTarget.scrollLeft = g.left - by;
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        style={{ paddingInline: `${((1 - share) / 2) * 100}%` }}
        className="relative flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl py-3 outline-none select-none [scrollbar-width:none] focus-visible:bg-brand/8 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}, ${s.name}`} className="w-full shrink-0 snap-center">
            <div className="will-change-transform">{s.content}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-3">
        <Btn size="icon" aria-label="Before" disabled={at === 0} onClick={() => go(at - 1)} className="size-9 rounded-xl">
          <CaretLeftIcon weight="bold" className="size-3.5" />
        </Btn>
        <span aria-hidden="true" className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button key={s.id} type="button" tabIndex={-1} onClick={() => go(i)} className={cn("h-2 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-300 ease-[cubic-bezier(.2,0,0,1)]", i === at ? "w-6 bg-brand" : "w-2 bg-line-strong hover:bg-muted-foreground")} />
          ))}
        </span>
        <Btn size="icon" aria-label="Next" disabled={at === slides.length - 1} onClick={() => go(at + 1)} className="size-9 rounded-xl">
          <CaretRightIcon weight="bold" className="size-3.5" />
        </Btn>
      </div>
    </section>
  );
}
