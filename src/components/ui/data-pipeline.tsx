"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Landmark,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { siZerodha } from "simple-icons";

import { cn } from "@/lib/utils";

type Mode = "equities" | "smart" | "burst";

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: "equities", label: "Balanced", desc: "Cycles orders across NSE, BSE, and CDSL settlement" },
  { id: "smart", label: "Smart Route", desc: "Picks the venue with the lowest active queue" },
  { id: "burst", label: "NSE Heavy", desc: "Mirrors retail equity flow (4 : 2 : 1)" },
];

const SOURCES = [
  { id: "web", label: "Kite Web", sub: "Browser orders", y: 46, color: "#10b981" },
  { id: "mobile", label: "Kite Mobile", sub: "iOS & Android", y: 120, color: "#8b5cf6" },
  { id: "api", label: "Kite Connect", sub: "REST & WebSocket", y: 194, color: "#f59e0b" },
] as const;

const DESTINATIONS = [
  { id: "nse", name: "NSE", sub: "Equity & F&O", weight: 4, y: 46, color: "#10b981", logo: "/images/brokers/nse.svg" },
  { id: "bse", name: "BSE", sub: "Cash & Debt", weight: 2, y: 120, color: "#f59e0b", logo: "/images/brokers/bse.png" },
  { id: "cdsl", name: "CDSL", sub: "Demat ledger", weight: 1, y: 194, color: "#8b5cf6", logo: "/images/brokers/cdsl.svg" },
] as const;

const WEIGHTED_SEQ = [0, 0, 0, 0, 1, 1, 2];

interface InFlight {
  id: number;
  source: number;
  target: number;
  phase: "to-oms" | "to-dest";
}

/**
 * Smooth 60fps traveling dot using requestAnimationFrame + SVG getPointAtLength.
 * Avoids SMIL <animateMotion> timeline bugs when React mounts elements dynamically.
 */
function TravelingDot({
  d,
  color,
  durationMs,
}: {
  d: string;
  color: string;
  durationMs: number;
}) {
  const pathRef = React.useRef<SVGPathElement | null>(null);
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    let raf = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const raw = Math.min(1, (now - start) / durationMs);
      // Smooth ease-in-out
      const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const pt = el.getPointAtLength(t * len);
      setPos({ x: pt.x, y: pt.y });
      if (raw < 1) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [d, durationMs]);

  return (
    <g>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      {pos ? (
        <g>
          <circle cx={pos.x} cy={pos.y} r="7.5" fill={color} fillOpacity="0.22" />
          <circle cx={pos.x} cy={pos.y} r="4.2" fill={color} />
        </g>
      ) : null}
    </g>
  );
}

export interface DataPipelineProps {
  className?: string;
}

export function DataPipeline({ className }: DataPipelineProps) {
  const rm = useReducedMotion();
  const [running, setRunning] = React.useState(true);
  const [mode, setMode] = React.useState<Mode>("equities");
  const [online, setOnline] = React.useState<[boolean, boolean, boolean]>([true, true, true]);
  const [counts, setCounts] = React.useState<[number, number, number]>([0, 0, 0]);
  const [load, setLoad] = React.useState<[number, number, number]>([58, 28, 36]);
  const [inFlight, setInFlight] = React.useState<InFlight | null>(null);
  const [status, setStatus] = React.useState("Streaming simulated orders via Zerodha OMS…");

  const srcRef = React.useRef(0);
  const rrRef = React.useRef(0);
  const wRef = React.useRef(0);
  const pktIdRef = React.useRef(1);
  const onlineRef = React.useRef(online);
  const loadRef = React.useRef(load);
  const modeRef = React.useRef(mode);
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    onlineRef.current = online;
  }, [online]);
  React.useEffect(() => {
    loadRef.current = load;
  }, [load]);
  React.useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const clearTimers = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  };

  React.useEffect(() => () => clearTimers(), []);

  const dispatchOne = React.useCallback(() => {
    const up = onlineRef.current;
    const q = loadRef.current;
    const m = modeRef.current;
    const alive = [0, 1, 2].filter((i) => up[i]);
    if (alive.length === 0) {
      setInFlight(null);
      setStatus("All venues offline — click any venue to reconnect.");
      return;
    }

    let target = alive[0]!;
    let note = "";

    if (m === "equities") {
      target = alive[rrRef.current % alive.length]!;
      rrRef.current += 1;
      note = `OMS → ${DESTINATIONS[target]!.name}`;
    } else if (m === "smart") {
      target = alive.reduce((best, i) => (q[i]! < q[best]! ? i : best), alive[0]!);
      note = `Lowest queue (${q[target]}%) → ${DESTINATIONS[target]!.name}`;
    } else {
      const pool = WEIGHTED_SEQ.filter((i) => up[i]);
      target = pool[wRef.current % pool.length]!;
      wRef.current += 1;
      note = `Weighted → ${DESTINATIONS[target]!.name}`;
    }

    const source = srcRef.current % SOURCES.length;
    srcRef.current += 1;
    const id = pktIdRef.current++;
    // Deliberately readable traversal speed so you can clearly watch each dot travel
    const legMs = rm ? 120 : 880;

    clearTimers();
    setInFlight({ id, source, target, phase: "to-oms" });
    setStatus(`${SOURCES[source]!.label} → Zerodha OMS`);

    timersRef.current.push(
      setTimeout(() => {
        setInFlight({ id, source, target, phase: "to-dest" });
        setStatus(note);
      }, legMs),
    );

    timersRef.current.push(
      setTimeout(() => {
        setInFlight(null);
        setCounts((c) => {
          const next: [number, number, number] = [...c];
          next[target] = next[target]! + 1;
          return next;
        });
        setLoad((prev) => {
          const decayed: [number, number, number] = [
            Math.max(10, prev[0] - 8),
            Math.max(10, prev[1] - 8),
            Math.max(10, prev[2] - 8),
          ];
          decayed[target] = Math.min(94, decayed[target]! + 22);
          return decayed;
        });
      }, legMs * 2),
    );
  }, [rm]);

  React.useEffect(() => {
    if (!running) return;
    dispatchOne();
    const interval = setInterval(dispatchOne, rm ? 700 : 2100);
    return () => {
      clearInterval(interval);
      clearTimers();
    };
  }, [running, dispatchOne, rm]);

  const toggleDest = (idx: number) => {
    setOnline((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = !next[idx];
      setStatus(`${DESTINATIONS[idx]!.name} marked ${next[idx] ? "online" : "offline"}.`);
      return next;
    });
  };

  const reset = () => {
    clearTimers();
    setInFlight(null);
    setOnline([true, true, true]);
    setCounts([0, 0, 0]);
    setLoad([58, 28, 36]);
    srcRef.current = 0;
    rrRef.current = 0;
    wRef.current = 0;
    setStatus("Reset. Ready to stream simulated orders.");
  };

  const totalOrders = counts[0] + counts[1] + counts[2];
  const onlineCount = online.filter(Boolean).length;
  const modeMeta = MODES.find((m) => m.id === mode) ?? MODES[0]!;

  const inPath = (y: number) => `M 150 ${y} C 212 ${y}, 212 120, 260 120`;
  const outPath = (y: number) => `M 340 120 C 388 120, 388 ${y}, 442 ${y}`;

  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-line bg-bg p-4 text-fg shadow-[var(--shadow-tactile-surface)] sm:p-5",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-semibold tracking-tight text-fg">
            Zerodha order flow
          </h3>
          <p className="text-xs text-muted">{modeMeta.desc}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRunning((v) => {
                const next = !v;
                if (!next) {
                  clearTimers();
                  setInFlight(null);
                  setStatus("Stopped.");
                }
                return next;
              });
            }}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-fg px-3.5 text-xs font-medium text-bg shadow-[var(--shadow-tactile-primary)] outline-none transition-all hover:opacity-90 active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring/40 sm:min-h-[30px]"
          >
            {running ? (
              <>
                <Pause className="size-3" aria-hidden="true" />
                Stop
              </>
            ) : (
              <>
                <Play className="size-3" aria-hidden="true" />
                Start
              </>
            )}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset order flow"
            title="Reset"
            className="inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-lg border border-line bg-surface px-2.5 text-muted shadow-[var(--shadow-tactile-muted)] outline-none transition-colors hover:text-fg active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring/40 sm:min-h-[30px]"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mode switcher */}
      <div
        role="tablist"
        aria-label="Order routing mode"
        className="mt-3.5 inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5"
      >
        {MODES.map((m) => {
          const active = m.id === mode;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(m.id)}
              className={cn(
                "relative min-h-[32px] cursor-pointer rounded-md border-0 bg-transparent px-3 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 sm:min-h-[26px]",
                active ? "text-fg" : "text-muted hover:text-fg",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="oms-mode-pill"
                  transition={rm ? { duration: 0.08 } : { type: "spring", stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-md bg-bg ring-1 ring-line shadow-[var(--shadow-tactile-surface)]"
                />
              ) : null}
              <span className="relative z-10 whitespace-nowrap">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Diagram well: calm static tracks, crisp visible traversal dot (no flashing halo/ring) */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface/55 px-3 py-4 sm:px-4">
        <div className="relative mx-auto h-[240px] w-full min-w-[540px] max-w-[600px]">
          <svg
            viewBox="0 0 600 240"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden="true"
          >
            {SOURCES.map((src, i) => {
              const d = inPath(src.y);
              const isFlying = inFlight?.phase === "to-oms" && inFlight.source === i;
              return (
                <g key={src.id}>
                  <path
                    d={d}
                    fill="none"
                    strokeDasharray="4 4"
                    className="stroke-line-strong"
                    strokeWidth={1.35}
                  />
                  {isFlying && !rm ? (
                    <TravelingDot key={`s-${inFlight.id}`} d={d} color={src.color} durationMs={860} />
                  ) : null}
                </g>
              );
            })}

            {DESTINATIONS.map((dest, i) => {
              const d = outPath(dest.y);
              const isUp = online[i] ?? false;
              const isFlying = isUp && inFlight?.phase === "to-dest" && inFlight.target === i;
              return (
                <g key={dest.id}>
                  <path
                    d={d}
                    fill="none"
                    strokeDasharray="4 4"
                    className={isUp ? "stroke-line-strong" : "stroke-line opacity-30"}
                    strokeWidth={1.35}
                  />
                  {isFlying && !rm ? (
                    <TravelingDot key={`d-${inFlight.id}`} d={d} color={dest.color} durationMs={860} />
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* Left: Official Zerodha Kite logo on Kite client nodes */}
          {SOURCES.map((src) => (
            <div
              key={src.id}
              style={{ top: src.y - 24 }}
              className="absolute left-0 flex h-[48px] w-[150px] items-center gap-2.5 rounded-xl border border-line bg-bg px-2.5 text-left shadow-[var(--shadow-tactile-surface)]"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/brokers/kite.svg"
                  alt="Zerodha Kite"
                  width={18}
                  height={12}
                  className="h-3 w-[18px] object-contain"
                  draggable={false}
                />
              </span>
              <div className="min-w-0">
                <div className="truncate whitespace-nowrap text-[11px] font-semibold text-fg">
                  {src.label}
                </div>
                <div className="truncate whitespace-nowrap text-[9.5px] text-muted">
                  {src.sub}
                </div>
              </div>
            </div>
          ))}

          {/* Center: Zerodha OMS (official simple-icons mark) */}
          <div className="absolute top-[74px] left-[260px] flex w-[80px] flex-col items-center">
            <div className="flex size-[72px] items-center justify-center rounded-2xl border border-line bg-bg shadow-[var(--shadow-tactile-raised)]">
              <svg
                viewBox="0 0 24 24"
                fill="#387ED1"
                aria-label="Zerodha"
                className="size-8 shrink-0"
              >
                <path d={siZerodha.path} />
              </svg>
            </div>
            <span className="mt-1.5 whitespace-nowrap text-[10.5px] font-semibold text-fg">
              Zerodha OMS
            </span>
            <span className="whitespace-nowrap font-mono text-[9.5px] tabular-nums text-muted">
              {totalOrders} orders
            </span>
          </div>

          {/* Right: Exchanges & Clearing */}
          {DESTINATIONS.map((dest, i) => {
            const isUp = online[i] ?? false;
            const pct = isUp ? load[i]! : 0;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => toggleDest(i)}
                style={{ top: dest.y - 26 }}
                aria-label={`${dest.name} is ${isUp ? "online" : "offline"}. Click to toggle.`}
                className={cn(
                  "absolute right-0 flex h-[52px] w-[158px] cursor-pointer flex-col justify-center gap-1.5 overflow-hidden rounded-xl border border-line bg-bg px-2.5 text-left shadow-[var(--shadow-tactile-surface)] outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring/40",
                  !isUp && "opacity-45",
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-white p-0.5">
                      {dest.logo ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={dest.logo}
                          alt={dest.name}
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      ) : (
                        <Landmark className="size-3.5 text-zinc-800" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate whitespace-nowrap text-[11px] font-semibold leading-tight text-fg">
                        {dest.name}
                      </div>
                      <div className="truncate whitespace-nowrap font-mono text-[8.5px] text-muted">
                        {dest.sub} · {isUp ? counts[i] : "OFF"}
                      </div>
                    </div>
                  </div>
                  <span
                    style={isUp ? { backgroundColor: dest.color } : undefined}
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      isUp ? undefined : "bg-rose-500/75",
                    )}
                    title={isUp ? "Online" : "Offline"}
                  />
                </div>

                <div className="h-1 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isUp ? dest.color : undefined,
                      opacity: 0.65,
                    }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-mono text-body">{status}</span>
        <span className="shrink-0 font-mono text-muted">
          {onlineCount}/{DESTINATIONS.length} online · simulated
        </span>
      </div>
    </div>
  );
}