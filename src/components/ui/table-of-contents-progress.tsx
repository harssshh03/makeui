"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ReadingSection {
  id: string;
  title: string;
}

export interface TableOfContentsProgressProps {
  /** Parts of the text. Each id must be on an element inside the scroller. */
  sections: ReadingSection[];
  /** The element that scrolls. */
  scroller: React.RefObject<HTMLElement | null>;
  /** Minutes the whole text takes. */
  minutes?: number;
  className?: string;
}

/** Every part fills by itself as you read it, so you see how long each one is. */
export function TableOfContentsProgress({ sections, scroller, minutes, className }: TableOfContentsProgressProps) {
  const [read, setRead] = React.useState<number[]>([]);
  React.useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      const end = box.scrollHeight - box.clientHeight;
      const line = box.scrollTop + (end ? (box.scrollTop / end) * box.clientHeight : box.clientHeight);
      const home = box.getBoundingClientRect().top - box.scrollTop;
      const tops = sections.map((s) => (box.querySelector(`#${CSS.escape(s.id)}`)?.getBoundingClientRect().top ?? 0) - home);
      setRead(tops.map((top, i) => Math.min(1, Math.max(0, (line - top) / ((tops[i + 1] ?? box.scrollHeight) - top)))));
    };
    const ask = () => (frame ||= requestAnimationFrame(look));
    ask();
    box.addEventListener("scroll", ask, { passive: true });
    const size = new ResizeObserver(ask);
    size.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("scroll", ask);
      size.disconnect();
    };
  }, [scroller, sections]);

  const now = Math.max(0, read.findLastIndex((r) => r > 0));
  const all = read.length ? read.reduce((a, b) => a + b, 0) / read.length : 0;
  const left = minutes ? Math.ceil(minutes * (1 - all)) : 0;
  return (
    <nav aria-label="In this text" data-slot="table-of-contents-progress" className={cn("text-left text-[13px] text-fg", className)}>
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={i === now ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                scroller.current?.querySelector(`#${CSS.escape(s.id)}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={cn("flex items-stretch gap-3 rounded-lg py-0.5 no-underline outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]", i === now ? "font-medium text-fg" : "text-muted-foreground hover:text-fg")}
            >
              <span className="relative w-0.75 shrink-0 overflow-hidden rounded-full bg-line-strong">
                <span className="absolute inset-0 origin-top bg-brand" style={{ transform: `scaleY(${read[i] ?? 0})` }} />
              </span>
              <span className="py-1">{s.title}</span>
            </a>
          </li>
        ))}
      </ol>
      {minutes ? (
        <p role="status" className="m-0 mt-3 pl-3.5 text-muted-foreground tabular-nums">
          {left > 0 && all < 0.98 ? `${left} min left` : "All read"}
        </p>
      ) : null}
    </nav>
  );
}
