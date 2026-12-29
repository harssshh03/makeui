"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ResizablePane {
  id: string;
  label: string;
  content: React.ReactNode;
  /** Share of the width at the start, in percent. */
  start: number;
  /** Smallest share, in percent. */
  min?: number;
}

export interface ResizablePanelsProps {
  panes: ResizablePane[];
  className?: string;
}

/** Pull the edge between two panes. Press it twice to put things back. */
export function ResizablePanels({ panes, className }: ResizablePanelsProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = React.useState(() => panes.map((p) => p.start));
  const [pull, setPull] = React.useState<{ i: number; x: number; from: number[] } | null>(null);
  const shift = (i: number, by: number, from: number[]) => {
    const [a, b] = [from[i]!, from[i + 1]!];
    const d = Math.max((panes[i]!.min ?? 15) - a, Math.min(b - (panes[i + 1]!.min ?? 15), by));
    setSizes(from.map((s, k) => (k === i ? a + d : k === i + 1 ? b - d : s)));
  };
  return (
    <div ref={box} data-slot="resizable-panels" className={cn("flex h-72 w-full text-sm text-fg", pull && "cursor-col-resize select-none", className)}>
      {panes.map((p, i) => (
        <React.Fragment key={p.id}>
          {i ? (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={`Edge between ${panes[i - 1]!.label} and ${p.label}`}
              aria-valuenow={Math.round(sizes[i - 1]!)}
              aria-valuemin={panes[i - 1]!.min ?? 15}
              aria-valuemax={Math.round(sizes[i - 1]! + sizes[i]! - (p.min ?? 15))}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setPull({ i: i - 1, x: e.clientX, from: sizes });
              }}
              onPointerMove={(e) => pull && shift(pull.i, ((e.clientX - pull.x) / (box.current?.clientWidth || 1)) * 100, pull.from)}
              onPointerUp={() => setPull(null)}
              onPointerCancel={() => setPull(null)}
              onDoubleClick={() => setSizes(panes.map((x) => x.start))}
              onKeyDown={(e) => {
                const by = { ArrowLeft: -4, ArrowRight: 4 }[e.key];
                if (!by) return;
                e.preventDefault();
                shift(i - 1, by, sizes);
              }}
              className="group relative z-10 flex w-2.5 shrink-0 cursor-col-resize touch-none items-center justify-center outline-none after:absolute after:inset-y-0 after:-inset-x-1.5 after:content-['']"
            >
              <span
                className={cn(
                  "h-9 w-1 rounded-full bg-line-strong transition-[height,background-color] duration-200 ease-[cubic-bezier(.2,0,0,1)] group-hover:h-14 group-focus-visible:h-14 group-focus-visible:bg-brand",
                  pull?.i === i - 1 && "h-20 bg-brand group-hover:h-20",
                )}
              />
            </div>
          ) : null}
          <section aria-label={p.label} style={{ flex: `${sizes[i]} 1 0%` }} className="@container min-w-0 overflow-hidden rounded-2xl bg-bg shadow-[var(--shadow-tactile-surface)]">
            {p.content}
          </section>
        </React.Fragment>
      ))}
    </div>
  );
}
