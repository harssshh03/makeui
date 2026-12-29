"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircleIcon } from "@phosphor-icons/react";

import { useWidth, Tip } from "@/components/ui/chart-kit";
import { Btn, Choice } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MarketTicker {
  sign: string;
  name: string;
  /** The logo of the coin. */
  mark?: React.ReactNode;
  price: number;
  /** How restless it is. 0.002 is calm. */
  restless: number;
}

export interface MarketTerminalProps {
  tickers: MarketTicker[];
  /** Money to trade with. */
  cash: number;
  className?: string;
}

interface Candle {
  open: number;
  close: number;
  high: number;
  low: number;
}

const COUNT = 46;
const TICK = 700;
const PER = 8;

/** Always the same numbers for the same seed, so the server and the page agree. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  // Rounded, because not every machine agrees on the last digits of a sine.
  return Math.round(((v - Math.floor(v)) * 2 - 1) * 1e6) / 1e6;
};

function past(t: MarketTicker, seed: number) {
  const out: Candle[] = [];
  let close = t.price;
  for (let i = 0; i < COUNT; i++) {
    const open = close * (1 + noise(seed + i) * t.restless * 3 - t.restless * 0.25);
    out.unshift({ open, close, high: Math.max(open, close) * (1 + Math.abs(noise(seed + i + 0.3)) * t.restless * 1.5), low: Math.min(open, close) * (1 - Math.abs(noise(seed + i + 0.7)) * t.restless * 1.5) });
    close = open;
  }
  return out;
}

/** Cheap coins need more digits than dear ones. */
const cash2 = (n: number, whole = false) => {
  const digits = whole && n >= 1000 ? 0 : n > 0 && n < 1 ? 4 : 2;
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
};
const coins = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 100 ? 0 : n >= 1 ? 2 : 4 });
/** An amount worth about a thousand, as a round number. */
const start1000 = (price: number) => String(Number((1000 / price).toPrecision(1)));

/** Numbers flash the way they moved and settle again. Pause it when you need to think. */
export function MarketTerminal({ tickers, cash: start, className }: MarketTerminalProps) {
  const [ref, width] = useWidth();
  const [on, setOn] = React.useState(0);
  const [live, setLive] = React.useState(true);
  const [n, setN] = React.useState(0);
  const [charts, setCharts] = React.useState(() => tickers.map((t, i) => past(t, i * 100 + 7)));
  const [at, setAt] = React.useState<number | null>(null);
  const [cash, setCash] = React.useState(start);
  const [held, setHeld] = React.useState<Record<string, number>>({});
  const [side, setSide] = React.useState<"buy" | "sell">("buy");
  const [amount, setAmount] = React.useState(() => start1000(tickers[0]?.price ?? 1));
  const [orders, setOrders] = React.useState<{ id: number; text: string }[]>([]);

  React.useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      setN((x) => x + 1);
      setCharts((all) =>
        all.map((candles, i) => {
          const last = candles.at(-1)!;
          const close = last.close * (1 + (Math.random() - 0.495) * tickers[i]!.restless * 1.6);
          if ((candles as Candle[] & { age?: number }).length && Math.random() < 1 / PER) return [...candles.slice(1), { open: last.close, close, high: Math.max(last.close, close), low: Math.min(last.close, close) }];
          return [...candles.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close) }];
        }),
      );
    }, TICK);
    return () => clearInterval(timer);
  }, [live, tickers]);

  const t = tickers[on]!;
  const candles = charts[on]!;
  const now = candles.at(-1)!.close;
  const first = candles[0]!.open;
  const change = ((now - first) / first) * 100;
  const height = width > 560 ? 340 : 240;
  const top = Math.max(...candles.map((c) => c.high));
  const low = Math.min(...candles.map((c) => c.low));
  const y = (v: number) => Math.round((12 + (1 - (v - low) / (top - low || 1)) * (height - 24)) * 100) / 100;
  const step = (width - 56) / COUNT;
  const seen = at === null ? null : candles[at];
  const pieces = Math.max(0, Number(amount) || 0);
  const cost = pieces * now;
  const mine = held[t.sign] ?? 0;
  const can = pieces > 0 && (side === "buy" ? cost <= cash : pieces <= mine);
  const book = (dir: 1 | -1) => Array.from({ length: 6 }, (_, i) => ({ price: now * (1 + dir * (i + 1) * t.restless * 0.35), size: 40 + Math.abs(noise(i * 9 + Math.floor(n / 2) + dir * 40 + on * 5)) * 460 }));
  const up = "text-success";
  const down = "text-destructive";
  const row = (b: { price: number; size: number }, dir: 1 | -1) => (
    <li key={b.price} className="relative flex h-6 items-center justify-between px-3 text-[13px] tabular-nums">
      <span className={cn("absolute inset-y-px right-0 rounded-l-md transition-[width] duration-300", dir > 0 ? "bg-destructive/10" : "bg-success/10")} style={{ width: `${(b.size / 500) * 100}%` }} />
      <span className={cn("relative", dir > 0 ? down : up)}>{cash2(b.price)}</span>
      <span className="relative text-muted-foreground">{coins((b.size * 100) / now)}</span>
    </li>
  );
  const panel = "rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]";

  return (
    <div data-slot="market-terminal" className={cn("@container h-full w-full overflow-y-auto bg-ground p-3 text-sm text-fg", className)}>
      <div className="grid min-h-full content-start gap-3 @2xl:grid-cols-[minmax(0,1fr)_15rem] @5xl:h-full @5xl:grid-cols-[13rem_minmax(0,1fr)_16rem] @5xl:content-stretch">
        <section aria-label="Coins" className={cn(panel, "p-1.5 @2xl:col-span-2 @5xl:col-span-1")}>
          <h2 className="m-0 hidden px-3 pt-2.5 pb-2 text-[13px] font-normal text-muted-foreground @5xl:block">Coins</h2>
          <ul className="m-0 flex list-none gap-0.5 overflow-x-auto p-0 [scrollbar-width:none] @5xl:flex-col">
            {tickers.map((x, i) => {
              const c = charts[i]!;
              const p = c.at(-1)!.close;
              const d = ((p - c[0]!.open) / c[0]!.open) * 100;
              return (
                <li key={x.sign} className="min-w-47 flex-1 @5xl:min-w-0">
                  <button type="button" aria-pressed={on === i} onClick={() => { setOn(i); setAmount(start1000(p)); }} className={cn("flex w-full cursor-pointer items-center gap-2.5 rounded-[18px] border-0 bg-transparent px-3 py-2 text-left text-fg outline-none transition-colors focus-visible:bg-brand/12", on === i ? "bg-accent" : "hover:bg-accent/60")}>
                    {x.mark ? <span className="shrink-0 [&_svg]:size-7">{x.mark}</span> : null}
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{x.sign}</span>
                      <span className="block truncate text-xs text-muted-foreground">{x.name}</span>
                    </span>
                    <span className="text-right text-[13px] tabular-nums">
                      <span className="block">{cash2(p)}</span>
                      <span className={cn("block text-xs", d < 0 ? down : up)}>
                        {d < 0 ? "−" : "+"}
                        {Math.abs(d).toFixed(1)}%
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label={t.name} className={cn(panel, "flex min-w-0 flex-col p-5")}>
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="m-0 flex items-center gap-2 text-[13px] font-normal text-muted-foreground [&_svg]:size-4.5">
                {t.mark}
                {t.name}, {t.sign} to US dollar
              </h1>
              <p className="m-0 flex items-baseline gap-2.5">
                <span className="text-3xl leading-tight font-semibold tracking-[-0.035em] tabular-nums">{cash2(seen?.close ?? now)}</span>
                <span className={cn("text-[13px] font-medium tabular-nums", change < 0 ? down : up)}>
                  {change < 0 ? "−" : "+"}
                  {Math.abs(change).toFixed(2)}%
                </span>
              </p>
            </div>
            <Btn size="sm" aria-pressed={!live} onClick={() => setLive(!live)}>
              <span className={cn("size-2 rounded-full transition-colors", live ? "bg-success" : "bg-line-strong")} />
              {live ? "Live" : "Paused"}
            </Btn>
          </header>
          <div
            ref={ref}
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const i = Math.floor((e.clientX - box.left) / step);
              setAt(i >= 0 && i < COUNT ? i : null);
            }}
            onPointerLeave={() => setAt(null)}
            className="relative mt-4"
          >
            <svg width={width} height={height} role="img" aria-label={`${t.name}, last ${COUNT} steps, from ${cash2(first)} to ${cash2(now)}`} className="block max-w-full">
              {[0, 1, 2, 3].map((k) => {
                const v = low + ((top - low) * (k + 0.5)) / 4;
                return (
                  <g key={k}>
                    <line x1="0" x2={width - 56} y1={y(v)} y2={y(v)} stroke="var(--line)" />
                    <text x={width} y={y(v)} dy="0.35em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                      {cash2(v, true)}
                    </text>
                  </g>
                );
              })}
              {candles.map((c, i) => {
                const rise = c.close >= c.open;
                const x = i * step + step / 2;
                return (
                  <g key={i} fill={rise ? "var(--success)" : "var(--destructive)"} opacity={at === null || at === i ? 1 : 0.45} className="transition-opacity duration-150">
                    <rect x={x - 0.75} y={y(c.high)} width="1.5" height={Math.max(1, y(c.low) - y(c.high))} rx="0.75" />
                    <rect x={x - Math.max(1.5, step * 0.32)} y={y(Math.max(c.open, c.close))} width={Math.max(3, step * 0.64)} height={Math.max(2, Math.abs(y(c.open) - y(c.close)))} rx="2" />
                  </g>
                );
              })}
              <g className="transition-transform duration-300" style={{ transform: `translateY(${y(now)}px)` }}>
                <line x1="0" x2={width - 58} stroke="var(--brand)" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round" />
                <rect x={width - 56} y="-10" width="56" height="20" rx="6" fill="var(--brand)" />
                <text x={width - 28} dy="0.35em" textAnchor="middle" fill="#fff" className="text-[11px] font-medium tabular-nums">
                  {cash2(now, true)}
                </text>
              </g>
            </svg>
            <Tip open={Boolean(seen)} x={at === null ? 0 : (at * step + step / 2) / width} y={y(seen?.high ?? now)}>
              <span className="grid grid-cols-2 gap-x-3 tabular-nums">
                <span>Open</span>
                <b className="text-right font-semibold text-fg">{cash2(seen?.open ?? 0)}</b>
                <span>High</span>
                <b className="text-right font-semibold text-fg">{cash2(seen?.high ?? 0)}</b>
                <span>Low</span>
                <b className="text-right font-semibold text-fg">{cash2(seen?.low ?? 0)}</b>
                <span>Close</span>
                <b className="text-right font-semibold text-fg">{cash2(seen?.close ?? 0)}</b>
              </span>
            </Tip>
          </div>
          <h2 className="mt-5 mb-1 text-[13px] font-normal text-muted-foreground">Your trades</h2>
          <ul aria-live="polite" className="m-0 min-h-16 flex-1 list-none p-0">
            <AnimatePresence initial={false}>
              {orders.map((o) => (
                <motion.li key={o.id} layout="position" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex h-8 items-center gap-2.5 tabular-nums">
                  <CheckCircleIcon weight="fill" className="size-4 text-success" />
                  {o.text}
                </motion.li>
              ))}
            </AnimatePresence>
            {orders.length ? null : <li className="leading-8 text-muted-foreground">Nothing yet. That is often the best trade.</li>}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-3">
          <section aria-label="Orders waiting" className={cn(panel, "p-2")}>
            <ul className="m-0 flex list-none flex-col-reverse p-0">{book(1).map((b) => row(b, 1))}</ul>
            <p className="m-0 px-3 py-1.5 text-base font-semibold tabular-nums">{cash2(now)}</p>
            <ul className="m-0 list-none p-0">{book(-1).map((b) => row(b, -1))}</ul>
          </section>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!can) return;
              const way = side === "buy" ? 1 : -1;
              setCash(cash - way * cost);
              setHeld({ ...held, [t.sign]: mine + way * pieces });
              setOrders([{ id: orders.length + 1, text: `${side === "buy" ? "Bought" : "Sold"} ${coins(pieces)} ${t.sign} at $${cash2(now)}` }, ...orders].slice(0, 4));
            }}
            className={cn(panel, "flex flex-1 flex-col p-4")}
          >
            <Choice
              label="Side"
              value={side}
              onValueChange={setSide}
              className="flex"
              options={[
                { value: "buy", label: "Buy" },
                { value: "sell", label: "Sell" },
              ]}
            />
            <label className="mt-3 flex h-11 items-center rounded-xl bg-accent px-3 transition-colors focus-within:bg-brand/10">
              <span className="text-muted-foreground">{t.sign}</span>
              <input inputMode="decimal" aria-label={`Amount of ${t.name}`} value={amount} onChange={(e) => /^\d{0,9}(\.\d{0,6})?$/.test(e.target.value) && setAmount(e.target.value)} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-base font-medium text-fg tabular-nums outline-none" />
            </label>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {[0.25, 0.5, 1].map((part) => {
                const all = side === "buy" ? (cash * 0.995) / now : mine;
                return (
                  <button key={part} type="button" disabled={!all} onClick={() => setAmount(String(Math.floor(all * part * 1e4) / 1e4))} className="h-8 cursor-pointer rounded-lg border-0 bg-transparent text-xs font-medium text-body outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg focus-visible:bg-accent active:scale-94 disabled:cursor-default disabled:opacity-40">
                    {part === 1 ? "Max" : `${part * 100}%`}
                  </button>
                );
              })}
            </div>
            <dl className="mx-0 mt-3 mb-4 grid grid-cols-2 gap-y-1 text-[13px] text-muted-foreground tabular-nums">
              <dt>{side === "buy" ? "Costs" : "Gives"}</dt>
              <dd className="m-0 text-right text-fg">${cash2(cost)}</dd>
              <dt>You own</dt>
              <dd className="m-0 text-right">
                {coins(mine)} {t.sign}
              </dd>
              <dt>Cash</dt>
              <dd className="m-0 text-right">${cash2(cash)}</dd>
            </dl>
            <Btn type="submit" disabled={!can} className={cn("mt-auto h-11 w-full text-sm text-white", side === "buy" ? "bg-[#1a7f4b] hover:bg-[#166d40]" : "bg-[#c92f33] hover:bg-[#b3282c]")}>
              {pieces > 0 && !can ? (side === "buy" ? "Not enough cash" : "You do not own that many") : `${side === "buy" ? "Buy" : "Sell"} ${t.sign}`}
            </Btn>
          </form>
        </div>
      </div>
    </div>
  );
}
