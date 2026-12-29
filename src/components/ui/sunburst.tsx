"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretLeftIcon } from "@phosphor-icons/react";

import { hue, Legend } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface SunburstNode {
  label: string;
  /** Leave it out when there are children. */
  value?: number;
  children?: SunburstNode[];
}

export interface SunburstProps {
  root: SunburstNode;
  format?: (value: number) => string;
  size?: number;
  className?: string;
}

const sum = (n: SunburstNode): number => n.children?.reduce((t, c) => t + sum(c), 0) ?? n.value ?? 0;

/** Two rings at a time. Press a part to go in, and the middle to come back out. */
export function Sunburst({ root, format = String, size = 260, className }: SunburstProps) {
  const reduced = useReducedMotion();
  const [path, setPath] = React.useState<SunburstNode[]>([root]);
  const [over, setOver] = React.useState<SunburstNode | null>(null);
  const here = path.at(-1) ?? root;
  const total = sum(here) || 1;
  const p = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
  const slice = (a: number, b: number, r1: number, r2: number) => {
    const end = Math.min(b - 0.012, a + Math.PI * 2 - 0.001);
    const big = end - a > Math.PI ? 1 : 0;
    return `M${p(a, r1)}L${p(a, r2)}A${r2} ${r2} 0 ${big} 1 ${p(end, r2)}L${p(end, r1)}A${r1} ${r1} 0 ${big} 0 ${p(a, r1)}Z`;
  };
  const arcs: { node: SunburstNode; a: number; b: number; ring: 0 | 1; color: string; top: SunburstNode }[] = [];
  let a = 0;
  here.children?.forEach((child, i) => {
    const b = a + (sum(child) / total) * Math.PI * 2;
    arcs.push({ node: child, a, b, ring: 0, color: hue(i), top: child });
    let c = a;
    child.children?.forEach((leaf) => {
      const d = c + (sum(leaf) / total) * Math.PI * 2;
      arcs.push({ node: leaf, a: c, b: d, ring: 1, color: hue(i), top: child });
      c = d;
    });
    a = b;
  });
  const seen = over ?? here;
  return (
    <figure data-slot="sunburst" className={cn("m-0 flex w-full flex-col items-center gap-4 text-sm text-fg", className)}>
      <div className="relative" style={{ width: size, height: size }} onPointerLeave={() => setOver(null)}>
        <svg viewBox="-104 -104 208 208" className="size-full overflow-visible">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.g
              key={here.label}
              initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -30, scale: 0.9 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ type: "spring", duration: 0.55, bounce: 0.1 }}
            >
              {arcs.map((arc) => {
                const deep = Boolean(arc.node.children);
                const dim = over !== null && over !== arc.node && over !== arc.top && !(over.children?.includes(arc.node) ?? false);
                return (
                  <path
                    key={`${arc.top.label}${arc.node.label}${arc.ring}`}
                    d={slice(arc.a, arc.b, arc.ring ? 76 : 46, arc.ring ? 100 : 74)}
                    fill={arc.color}
                    fillOpacity={dim ? 0.2 : arc.ring ? 0.5 : 1}
                    role={deep ? "button" : undefined}
                    tabIndex={deep ? 0 : undefined}
                    aria-label={deep ? `Open ${arc.node.label}, ${format(sum(arc.node))}` : undefined}
                    onPointerEnter={() => setOver(arc.node)}
                    onFocus={() => setOver(arc.node)}
                    onBlur={() => setOver(null)}
                    onClick={() => {
                      const to = arc.node.children ? arc.node : arc.top;
                      if (!to.children || to === here) return;
                      setPath([...path, to]);
                      setOver(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" || !deep) return;
                      setPath([...path, arc.node]);
                      setOver(null);
                    }}
                    className={cn("outline-none transition-[fill-opacity] duration-150", (deep || arc.ring) && "cursor-pointer")}
                  />
                );
              })}
            </motion.g>
          </AnimatePresence>
        </svg>
        <button
          type="button"
          disabled={path.length < 2}
          aria-label={path.length > 1 ? `Back to ${path.at(-2)?.label}` : here.label}
          onClick={() => setPath(path.slice(0, -1))}
          className="absolute inset-[29%] grid place-items-center rounded-full border-0 bg-transparent p-0 text-center text-fg outline-none transition-colors enabled:cursor-pointer enabled:hover:bg-accent focus-visible:bg-accent"
        >
          <span className="max-w-full px-2">
            {path.length > 1 && !over ? <CaretLeftIcon weight="bold" className="mx-auto mb-0.5 size-3.5 text-muted-foreground" /> : null}
            <span className="block text-lg leading-tight font-semibold tracking-tight tabular-nums">{format(sum(seen))}</span>
            <span className="block truncate text-xs text-muted-foreground">{seen.label}</span>
          </span>
        </button>
      </div>
      <Legend className="justify-center" items={(here.children ?? []).map((c, i) => ({ label: c.label, color: hue(i) }))} />
    </figure>
  );
}
