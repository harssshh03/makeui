"use client";

import * as React from "react";
import { CaretRightIcon } from "@phosphor-icons/react";

import { PanelHead } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TraceSpan {
  id: string;
  name: string;
  service: string;
  /** Milliseconds from the start of the request. */
  start: number;
  ms: number;
  /** Id of the span that called it. */
  parent?: string;
  failed?: boolean;
  /** A line about it, shown when it is picked. */
  detail?: string;
}

export interface ObservabilityTraceProps {
  spans: TraceSpan[];
  title: string;
  className?: string;
}

/** The slow part is the one that spent the most time on its own work, not waiting for others. */
export function ObservabilityTrace({ spans, title, className }: ObservabilityTraceProps) {
  const [shut, setShut] = React.useState<string[]>([]);
  const alone = (s: TraceSpan) => s.ms - spans.filter((k) => k.parent === s.id).reduce((n, k) => n + k.ms, 0);
  const slow = [...spans].sort((a, b) => alone(b) - alone(a))[0];
  const [on, setOn] = React.useState(slow?.id);
  const total = Math.max(...spans.map((s) => s.start + s.ms), 1);
  const rows: (TraceSpan & { depth: number; kids: number })[] = [];
  const walk = (parent: string | undefined, depth: number) => {
    for (const s of spans.filter((x) => x.parent === parent)) {
      const kids = spans.filter((x) => x.parent === s.id).length;
      rows.push({ ...s, depth, kids });
      if (!shut.includes(s.id)) walk(s.id, depth + 1);
    }
  };
  walk(undefined, 0);
  const picked = spans.find((s) => s.id === on);
  const flip = (id: string) => setShut((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  return (
    <section data-slot="observability-trace" className={cn("w-full rounded-3xl bg-bg p-5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <PanelHead title={title} note={slow ? `Slowest part: ${slow.name}` : undefined}>
        <span className="text-xl font-semibold tracking-tight tabular-nums">{total} ms</span>
      </PanelHead>
      <div role="tree" aria-label={title} className="mt-4 flex flex-col gap-0.5">
        {rows.map((s, i) => (
          <div
            key={s.id}
            role="treeitem"
            aria-level={s.depth + 1}
            aria-selected={on === s.id}
            aria-expanded={s.kids ? !shut.includes(s.id) : undefined}
            tabIndex={on === s.id || (!rows.some((r) => r.id === on) && i === 0) ? 0 : -1}
            onClick={() => (on === s.id && s.kids ? flip(s.id) : setOn(s.id))}
            onKeyDown={(e) => {
              const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              const to = by ? rows[i + by] : undefined;
              if (to) {
                e.preventDefault();
                setOn(to.id);
                (e.currentTarget.parentElement?.children[i + by!] as HTMLElement | undefined)?.focus();
              } else if (s.kids && (e.key === "ArrowLeft") !== shut.includes(s.id) && /ArrowLeft|ArrowRight/.test(e.key)) flip(s.id);
            }}
            className={cn("grid cursor-pointer grid-cols-[minmax(0,42%)_1fr] items-center gap-3 rounded-[10px] px-2 py-1.5 outline-none transition-colors", on === s.id ? "bg-brand/12" : "hover:bg-accent focus-visible:bg-accent")}
          >
            <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: s.depth * 12 }}>
              <CaretRightIcon weight="bold" className={cn("size-3 shrink-0 text-muted-foreground transition-transform duration-200", s.kids ? !shut.includes(s.id) && "rotate-90" : "invisible")} />
              <span className="truncate">{s.name}</span>
            </span>
            <span className="relative h-5">
              <span
                className={cn("absolute top-1 h-3 rounded-[4px]", s.failed ? "bg-destructive" : s.id === slow?.id ? "bg-chart-2" : "bg-chart-1/45")}
                style={{ left: `${(s.start / total) * 80}%`, width: `max(3px, ${(s.ms / total) * 80}%)` }}
              />
              <span className="absolute text-xs leading-5 whitespace-nowrap text-muted-foreground tabular-nums" style={{ left: `calc(${((s.start + s.ms) / total) * 80}% + 6px)` }}>
                {s.ms}
              </span>
            </span>
          </div>
        ))}
      </div>
      {picked ? (
        <p aria-live="polite" className="mt-4 mb-0 rounded-2xl bg-accent px-4 py-3 text-[13px] leading-relaxed text-body">
          <b className="font-semibold text-fg">{picked.service}</b>, {picked.ms} ms, {alone(picked)} ms of it on its own. {picked.detail}
        </p>
      ) : null}
    </section>
  );
}
