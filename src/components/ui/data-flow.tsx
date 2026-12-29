"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import {
  ChartBarIcon,
  CreditCardIcon,
  DeviceMobileIcon,
  EnvelopeSimpleIcon,
  PauseIcon,
  PlayIcon,
  StorefrontIcon,
  TrayIcon,
  TruckIcon,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface PipelineNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** How many items it can handle in a second. For a source, how many it sends. */
  perSecond: number;
  /** How many items may wait here before the steps in front have to hold. */
  limit?: number;
  /** Colour of the items a source sends. */
  color?: string;
}

export interface PipelineProps {
  title?: string;
  nodes: PipelineNode[];
  /** Pairs of node ids, from one step to the next. An item goes to every step its node points at. */
  edges: [from: string, to: string][];
  /** Names for the traffic buttons, and how much each multiplies what the sources send. */
  traffic?: { label: string; times: number }[];
  onPausedChange?: (paused: string[]) => void;
  className?: string;
}

const SAMPLE: Pick<PipelineProps, "nodes" | "edges"> = {
  nodes: [
    { id: "web", label: "Web shop", icon: <StorefrontIcon weight="bold" />, perSecond: 1.2, color: "#f59e0b" },
    { id: "app", label: "Mobile app", icon: <DeviceMobileIcon weight="bold" />, perSecond: 0.8, color: "#3b9cf5" },
    { id: "queue", label: "Order queue", icon: <TrayIcon weight="bold" />, perSecond: 8, limit: 24 },
    { id: "pay", label: "Take payment", icon: <CreditCardIcon weight="bold" />, perSecond: 3, limit: 6 },
    { id: "ship", label: "Warehouse", icon: <TruckIcon weight="bold" />, perSecond: 6 },
    { id: "mail", label: "Receipt email", icon: <EnvelopeSimpleIcon weight="bold" />, perSecond: 6 },
    { id: "stats", label: "Sales report", icon: <ChartBarIcon weight="bold" />, perSecond: 6 },
  ],
  edges: [
    ["web", "queue"],
    ["app", "queue"],
    ["queue", "pay"],
    ["pay", "ship"],
    ["pay", "mail"],
    ["pay", "stats"],
  ],
};

const TRAFFIC = [
  { label: "Quiet", times: 0.5 },
  { label: "Steady", times: 1 },
  { label: "Rush", times: 2.6 },
];

const SPEED = 190; // pixels a second along a line
const WINDOW = 4; // seconds that "a second" figures are averaged over

type Status = "running" | "paused" | "holding" | "full";
interface Reading {
  waiting: number;
  done: number;
  rate: number;
  status: Status;
}
interface Point {
  x: number;
  y: number;
}
interface Line {
  d: string;
  length: number;
  points: Point[];
}

interface Step {
  queue: string[];
  ready: number;
  done: number;
  recent: number[];
  /** Items on a line toward this step. They already have a place kept for them. */
  coming: number;
}

const QUIET: Reading = { waiting: 0, done: 0, rate: 0, status: "running" };

/** A pipeline you can poke. Items really queue: pause a step and everything in front of it backs up. */
export function DataFlow({
  title = "Orders",
  nodes = SAMPLE.nodes,
  edges = SAMPLE.edges,
  traffic = TRAFFIC,
  onPausedChange,
  className,
}: Partial<PipelineProps>) {
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const cards = React.useRef(new Map<string, HTMLElement>());
  const inView = useInView(root);
  const [paused, setPaused] = React.useState<string[]>([]);
  const [level, setLevel] = React.useState(Math.min(1, traffic.length - 1));
  const [readings, setReadings] = React.useState<Record<string, Reading>>({});
  const [lines, setLines] = React.useState<Line[]>([]);

  const next = React.useMemo(() => {
    const map = new Map<string, number[]>(nodes.map((n) => [n.id, []]));
    edges.forEach(([from], i) => map.get(from)?.push(i));
    return map;
  }, [nodes, edges]);

  /** Columns: a node sits one past the furthest node that feeds it. */
  const stages = React.useMemo(() => {
    const depth = new Map(nodes.map((n) => [n.id, 0]));
    for (let pass = 0; pass < nodes.length; pass++) {
      for (const [from, to] of edges)
        depth.set(to, Math.max(depth.get(to) ?? 0, (depth.get(from) ?? 0) + 1));
    }
    const columns: PipelineNode[][] = [];
    for (const node of nodes) (columns[depth.get(node.id) ?? 0] ??= []).push(node);
    return columns.filter(Boolean);
  }, [nodes, edges]);

  // Lines are measured from the cards, so they fit any layout.
  React.useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const measure = () => {
      const place = (id: string) => {
        const el = cards.current.get(id);
        return el && { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      };
      setLines(
        edges.map(([from, to]) => {
          const [a, b] = [place(from), place(to)];
          if (!a || !b) return { d: "", length: 0, points: [] };
          const across = b.x >= a.x + a.w;
          const start = across ? { x: a.x + a.w, y: a.y + a.h / 2 } : { x: a.x + a.w / 2, y: a.y + a.h };
          const end = across ? { x: b.x, y: b.y + b.h / 2 } : { x: b.x + b.w / 2, y: b.y };
          const mid = across ? (start.x + end.x) / 2 : (start.y + end.y) / 2;
          const d = across
            ? `M${start.x} ${start.y}C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`
            : `M${start.x} ${start.y}C${start.x} ${mid} ${end.x} ${mid} ${end.x} ${end.y}`;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d);
          const length = path.getTotalLength();
          const points = Array.from({ length: 41 }, (_, i) => path.getPointAtLength((i / 40) * length));
          return { d, length, points };
        }),
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [edges, stages]);

  /* Everything that moves lives outside React. It reports its numbers five times a second. */
  const live = React.useRef({ steps: new Map<string, Step>(), items: [] as { edge: number; at: number; color: string }[], time: 0 });
  const input = React.useRef({ paused, times: 1, lines, reduced });
  React.useEffect(() => {
    input.current = { paused, times: traffic[level]?.times ?? 1, lines, reduced };
  });

  React.useEffect(() => {
    live.current.steps = new Map(
      nodes.map((n) => [n.id, { queue: [], ready: 0, done: 0, recent: [], coming: 0 }]),
    );
    live.current.items = [];
  }, [nodes, edges]);

  React.useEffect(() => {
    if (!inView) return;
    const ctx = canvas.current?.getContext("2d");
    const world = live.current;
    const isSource = (id: string) => !edges.some(([, to]) => to === id);
    const limits = new Map(nodes.map((n) => [n.id, n.limit ?? 10]));
    let before = performance.now();
    let reported = 0;
    let frame = 0;

    const hasRoom = (id: string) =>
      next.get(id)!.every((e) => {
        const to = edges[e]![1];
        const step = world.steps.get(to)!;
        return step.queue.length + step.coming < limits.get(to)!;
      });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      world.time += dt;
      const { paused: off, times, lines: wires, reduced: still } = input.current;

      for (const node of nodes) {
        const step = world.steps.get(node.id);
        if (!step) continue;
        const source = isSource(node.id);
        const able = !off.includes(node.id) && (source || step.queue.length > 0) && hasRoom(node.id);
        if (!able) {
          step.ready = Math.min(step.ready, 0.9);
          continue;
        }
        step.ready += dt * node.perSecond * (source ? times : 1);
        if (step.ready < 1) continue;
        step.ready -= 1;
        const color = source ? (node.color ?? "#6c70f1") : step.queue.shift()!;
        step.done += 1;
        step.recent.push(world.time);
        for (const edge of next.get(node.id)!) {
          world.steps.get(edges[edge]![1])!.coming += 1;
          world.items.push({ edge, at: 0, color });
        }
      }

      world.items = world.items.filter((item) => {
        item.at += (dt * SPEED) / Math.max(40, wires[item.edge]?.length ?? 40);
        if (item.at < 1) return true;
        const to = world.steps.get(edges[item.edge]![1])!;
        to.coming -= 1;
        to.queue.push(item.color);
        return false;
      });

      const el = canvas.current;
      if (el && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const [w, h] = [el.offsetWidth, el.offsetHeight];
        if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
          el.width = Math.round(w * dpr);
          el.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        if (!still) {
          for (const item of world.items) {
            const points = wires[item.edge]?.points;
            if (!points?.length) continue;
            const spot = item.at * 40;
            const [a, b] = [points[Math.floor(spot)]!, points[Math.min(40, Math.floor(spot) + 1)]!];
            const part = spot % 1;
            // Pops out of one card and into the next.
            const size = 4 * Math.min(1, item.at * 8, (1 - item.at) * 8);
            ctx.beginPath();
            ctx.arc(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part, Math.max(0, size), 0, Math.PI * 2);
            ctx.fillStyle = item.color;
            ctx.fill();
          }
        }
      }

      if (world.time - reported > 0.2) {
        reported = world.time;
        setReadings(
          Object.fromEntries(
            nodes.map((node) => {
              const step = world.steps.get(node.id)!;
              step.recent = step.recent.filter((t) => t > world.time - WINDOW);
              const waiting = step.queue.length;
              const status: Status = off.includes(node.id)
                ? "paused"
                : !hasRoom(node.id)
                  ? "holding"
                  : waiting + step.coming >= limits.get(node.id)!
                    ? "full"
                    : "running";
              const rate = step.recent.length / Math.min(WINDOW, Math.max(1, world.time));
              return [node.id, { waiting, done: step.done, rate, status }];
            }),
          ),
        );
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, nodes, edges, next]);

  const toggle = (id: string) => {
    const now = paused.includes(id) ? paused.filter((p) => p !== id) : [...paused, id];
    setPaused(now);
    onPausedChange?.(now);
  };

  const ends = nodes.filter((n) => !next.get(n.id)!.length);
  const finished = Math.min(...ends.map((n) => readings[n.id]?.done ?? 0));
  const stuck = nodes.filter((n) => paused.includes(n.id));

  return (
    <section
      aria-label={`${title} pipeline`}
      data-slot="data-flow"
      className={cn(
        "@container w-full max-w-4xl overflow-hidden rounded-3xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pt-5 sm:px-7 sm:pt-6">
        <div>
          <h3 className="m-0 text-base font-semibold tracking-tight">{title}</h3>
          <p className="m-0 mt-0.5 text-[13px] text-body tabular-nums">{finished} finished</p>
        </div>
        <div role="group" aria-label="Traffic" className="flex rounded-full bg-accent p-1">
          {traffic.map((option, i) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={i === level}
              onClick={() => setLevel(i)}
              className={cn(
                "h-8 cursor-pointer rounded-full border-0 px-3.5 text-[13px] font-medium outline-none transition-[background-color,color,box-shadow] focus-visible:shadow-[var(--focus-ring)]",
                i === level
                  ? "bg-bg text-fg shadow-[var(--shadow-tactile-surface)]"
                  : "bg-transparent text-body hover:text-fg",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      <div
        ref={root}
        className="relative flex flex-col gap-12 px-5 py-8 sm:px-7 @2xl:flex-row @2xl:items-stretch @2xl:justify-between @2xl:gap-10"
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" fill="none">
          {lines.map((line, i) => (
            <path key={i} d={line.d} strokeWidth="1.5" className="stroke-line-strong" />
          ))}
        </svg>
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        {stages.map((column, c) => (
          <div
            key={c}
            className="flex min-w-0 flex-row items-center justify-center gap-3 @2xl:flex-1 @2xl:flex-col @2xl:items-stretch @2xl:gap-6"
          >
            {column.map((node) => {
              const { waiting, done, rate, status } = readings[node.id] ?? QUIET;
              const limit = node.limit ?? 10;
              const fill = Math.min(1, waiting / limit);
              const off = paused.includes(node.id);
              const end = !next.get(node.id)!.length;
              const line = off
                ? "Paused"
                : status === "holding"
                  ? "Holding"
                  : end
                    ? `${done} done`
                    : `${rate.toFixed(1)} a second`;
              return (
                <button
                  key={node.id}
                  ref={(el) => {
                    if (el) cards.current.set(node.id, el);
                    return () => void cards.current.delete(node.id);
                  }}
                  type="button"
                  aria-pressed={off}
                  aria-label={`${off ? "Resume" : "Pause"} ${node.label}`}
                  title={`${off ? "Resume" : "Pause"} ${node.label}`}
                  onClick={() => toggle(node.id)}
                  className={cn(
                    "group/node relative z-10 min-w-0 flex-1 cursor-pointer rounded-2xl border-0 bg-bg p-3 text-left outline-none transition-[box-shadow,scale,background-color] duration-200 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)] @2xl:w-full @2xl:flex-none",
                    off
                      ? "bg-accent"
                      : "shadow-[var(--shadow-tactile-surface)] hover:shadow-[var(--shadow-tactile-raised)]",
                  )}
                >
                  <span className="flex items-center gap-2.5 @max-sm:flex-col @max-sm:items-start">
                    <span
                      aria-hidden="true"
                      className="relative grid size-8 shrink-0 place-items-center rounded-[10px] bg-accent text-fg [&_svg]:size-4"
                    >
                      <span
                        className={cn(
                          "transition-opacity duration-150",
                          off ? "opacity-0" : "group-hover/node:opacity-0",
                        )}
                      >
                        {node.icon}
                      </span>
                      <span
                        className={cn(
                          "absolute inset-0 grid place-items-center transition-opacity duration-150",
                          off ? "opacity-100" : "opacity-0 group-hover/node:opacity-100",
                        )}
                      >
                        {off ? <PlayIcon weight="fill" /> : <PauseIcon weight="fill" />}
                      </span>
                    </span>
                    <span className="min-w-0 max-w-full">
                      <span className="block truncate text-[13px] font-medium">{node.label}</span>
                      <span
                        className={cn(
                          "block truncate text-xs tabular-nums",
                          status === "holding" ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground",
                        )}
                      >
                        {line}
                      </span>
                    </span>
                  </span>
                  {node.limit ? (
                    <span className="mt-3 block">
                      <span className="block h-1.5 overflow-hidden rounded-full bg-accent">
                        <span
                          className={cn(
                            "block h-full w-full origin-left rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none",
                            fill >= 0.95 ? "bg-red-500" : fill > 0.6 ? "bg-amber-500" : "bg-emerald-500",
                          )}
                          style={{ transform: `scaleX(${fill})` }}
                        />
                      </span>
                      <span className="mt-1.5 block text-xs text-muted-foreground tabular-nums">
                        {waiting} of {limit} waiting
                      </span>
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <p role="status" className="m-0 border-t border-line px-5 py-3.5 text-[13px] text-body sm:px-7">
        {stuck.length
          ? `${stuck.map((n) => n.label).join(" and ")} paused. Items wait in front until you resume.`
          : "Press a step to pause it and watch the line build up."}
      </p>
    </section>
  );
}
