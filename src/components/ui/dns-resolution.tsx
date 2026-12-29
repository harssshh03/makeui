"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwiseIcon, GlobeSimpleIcon } from "@phosphor-icons/react";

import { Btn, Fold, Mark, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DnsStep {
  /** Who is asked. */
  server: string;
  /** What they say. */
  answer: string;
  ms: number;
}

export interface DnsResolutionProps {
  name: string;
  steps: DnsStep[];
  /** The address in the end. */
  address: string;
  className?: string;
}

const ROW = 64;

/** The dot is the question going out and the answer coming back. Ask twice and it is already known. */
export function DnsResolution({ name, steps, address, className }: DnsResolutionProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(-1);
  const [known, setKnown] = React.useState(false);
  const busy = at >= 0 && at < steps.length;
  const height = steps.length * ROW;
  const total = steps.reduce((n, s) => n + s.ms, 0);

  React.useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setAt(at + 1), reduced ? 300 : 1000);
    return () => clearTimeout(timer);
  }, [at, busy, reduced]);

  // The way from the resolver to a server and back, as points on a soft curve.
  const way = (i: number) => {
    const y1 = height / 2;
    const y2 = i * ROW + ROW / 2;
    const out = Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      const u = 1 - t;
      const [a, b, c, d] = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      return [(b + c) * 42 + d * 84, (a + b) * y1 + (c + d) * y2] as const;
    });
    const all = [...out, ...[...out].reverse()];
    return { cx: all.map((p) => p[0]), cy: all.map((p) => p[1]), d: `M0 ${y1}C42 ${y1} 42 ${y2} 84 ${y2}` };
  };

  return (
    <section data-slot="dns-resolution" className={cn("w-full max-w-110 rounded-3xl bg-bg p-5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-[15px] font-semibold tracking-[-0.01em]">{name}</h3>
          <p aria-live="polite" className="m-0 text-[13px] text-muted-foreground tabular-nums">
            {busy ? `Asking ${steps[at]!.server}` : at < 0 ? "Where does it live?" : known ? "Remembered, 1 ms" : `Found in ${total} ms`}
          </p>
        </div>
        <Btn
          disabled={busy}
          onClick={() => {
            if (at >= steps.length) setKnown(true);
            else setAt(0);
          }}
        >
          {at < 0 || busy ? "Look it up" : "Ask again"}
        </Btn>
        {at >= steps.length ? (
          <Btn
            tone="quiet"
            size="icon"
            aria-label="Forget the answer"
            onClick={() => {
              setAt(-1);
              setKnown(false);
            }}
          >
            <ArrowCounterClockwiseIcon className="size-4" />
          </Btn>
        ) : null}
      </header>

      <div className="mt-5 grid items-center" style={{ gridTemplateColumns: "76px minmax(48px,84px) minmax(0,1fr)", height }}>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <motion.span
            animate={{ scale: at >= steps.length && !reduced ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 0.35 }}
            className={cn("grid size-13 place-items-center rounded-2xl transition-colors duration-250", at >= 0 ? "bg-brand/14 text-brand-text" : "bg-accent text-body")}
          >
            <GlobeSimpleIcon className="size-6" />
          </motion.span>
          <span className="text-xs text-muted-foreground">Resolver</span>
        </div>
        <svg viewBox={`0 0 84 ${height}`} preserveAspectRatio="none" aria-hidden="true" className="h-full w-full overflow-visible">
          {steps.map((s, i) => (
            <path key={s.server} d={way(i).d} fill="none" stroke={i < at ? "var(--brand)" : "var(--line-strong)"} strokeWidth="1.500" className="transition-[stroke] duration-300" />
          ))}
          {busy && !reduced ? (
            <motion.circle key={at} r="4.500" fill="var(--brand)" initial={{ cx: 0, cy: height / 2 }} animate={{ cx: way(at).cx, cy: way(at).cy }} transition={{ duration: 0.95, ease: "easeInOut" }} />
          ) : null}
        </svg>
        <ol className="m-0 list-none p-0">
          {steps.map((s, i) => {
            const done = i < at;
            return (
              <li key={s.server} className="flex items-center gap-3 pl-2" style={{ height: ROW }}>
                <div className="min-w-0 flex-1">
                  <span className={cn("block truncate font-medium transition-colors", i > at && "text-body")}>{s.server}</span>
                  <Swap id={done ? "yes" : "no"} className="max-w-full text-xs text-muted-foreground">
                    <span className="truncate">{done ? s.answer : "Not asked yet"}</span>
                  </Swap>
                </div>
                <span className={cn("text-xs text-muted-foreground tabular-nums transition-opacity duration-250", !done && "opacity-0")}>{s.ms} ms</span>
              </li>
            );
          })}
        </ol>
      </div>

      <Fold open={at >= steps.length}>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-success/12 px-4 py-3">
          <Mark state="done" />
          <span className="flex-1">It lives at</span>
          <span className="font-mono text-[13px] font-medium">{address}</span>
        </div>
      </Fold>
    </section>
  );
}
