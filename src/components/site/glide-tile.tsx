"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** One soft tile that follows the mouse from row to row. Its parent is the list, and needs `relative isolate`. */
export function GlideTile({ className }: { className?: string }) {
  const tile = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const el = tile.current;
    const list = el?.parentElement;
    if (!el || !list) return;
    let shown = false;
    const over = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>("a, button");
      if (e.pointerType !== "mouse" || !row) return;
      const [a, b] = [list.getBoundingClientRect(), row.getBoundingClientRect()];
      // It appears on the first row, and only glides from there.
      el.style.transitionProperty = shown ? "" : "opacity";
      el.style.translate = `${b.x - a.x + list.scrollLeft}px ${b.y - a.y + list.scrollTop}px`;
      el.style.width = `${b.width}px`;
      el.style.height = `${b.height}px`;
      el.style.opacity = "1";
      shown = true;
    };
    const leave = () => {
      el.style.opacity = "0";
      shown = false;
    };
    list.addEventListener("pointerover", over);
    list.addEventListener("pointerleave", leave);
    return () => {
      list.removeEventListener("pointerover", over);
      list.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <span
      ref={tile}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 -z-20 rounded-lg bg-accent/60 opacity-0 transition-[translate,height,opacity] duration-200 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none",
        className,
      )}
    />
  );
}
