"use client";

import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface StatsProps {
  title: string;
  stats: { value: number; before?: string; after?: string; text: string }[];
  className?: string;
}

/** The numbers count up once, when you get to them. */
export function Stats({ title, stats, className }: StatsProps) {
  return (
    <section data-slot="stats" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <div className="grid gap-10 @xl:grid-cols-[1fr_1.35fr] @xl:gap-12">
        <h2 className="m-0 max-w-[16ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-9">
          {stats.map((s) => (
            <div key={s.text} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm leading-snug text-muted-foreground">{s.text}</dt>
              <dd className="m-0 text-4xl leading-none font-semibold tracking-[-0.045em] tabular-nums @3xl:text-5xl">
                {s.before}
                <Count to={s.value} />
                {s.after}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Count({ to }: { to: number }) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const places = String(to).split(".")[1]?.length ?? 0;
  const say = React.useCallback((v: number) => v.toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places }), [places]);
  React.useEffect(() => {
    if (!seen || reduced) return;
    const run = animate(0, to, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = say(v);
      },
    });
    return () => run.stop();
  }, [reduced, say, seen, to]);
  return <span ref={ref}>{say(to)}</span>;
}
