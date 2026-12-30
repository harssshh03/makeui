"use client";

import * as React from "react";
import { Slider } from "@base-ui/react/slider";
import { CaretDownIcon, ChartLineIcon, MinusIcon, PlusIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Choice, scrolls } from "@/components/ui/kit";
import { Popover } from "@/components/ui/popover";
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
  /** In dollars. */
  volume: number;
}
type Side = "buy" | "sell";
interface Order {
  id: number;
  coin: number;
  side: Side;
  price: number;
  size: number;
  /** Still waiting for its price. */
  open: boolean;
}

/** The steps of the chart: minutes in one candle, and how far the price goes in it. */
const SPANS = [
  { value: "15m", label: "15m", minutes: 15, far: 0.55 },
  { value: "1h", label: "1h", minutes: 60, far: 1 },
  { value: "4h", label: "4h", minutes: 240, far: 1.7 },
  { value: "1D", label: "1D", minutes: 1440, far: 3 },
] as const;
type Span = (typeof SPANS)[number]["value"];
/** The sample market stops here, so that the server and the page draw the same thing. */
const END = Date.UTC(2026, 11, 30, 14);
const COUNT = 120;
const TICK = 800;
const [AXIS, FOOT] = [62, 24];

/** Always the same numbers for the same seed. Rounded, because not every machine agrees on the last digits of a sine. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return Math.round(((v - Math.floor(v)) * 2 - 1) * 1e6) / 1e6;
};
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

/** A made-up past that ends at today's price. */
function past(t: MarketTicker, seed: number, far: number, minutes: number) {
  const out: Candle[] = [];
  let close = t.price;
  for (let i = 0; i < COUNT; i++) {
    const [a, b, c, d] = [0, 0.3, 0.7, 0.9].map((k) => noise(seed + i + k)) as [number, number, number, number];
    // Now and then something happens.
    const jump = Math.abs(d) > 0.93 ? 2.6 : 1;
    const wave = Math.sin((i + seed) / 13) * 0.5 + Math.sin((i + seed) / 5) * 0.25;
    const open = close * (1 + (a * 1.5 * jump + wave) * t.restless * far);
    const wick = t.restless * far;
    out.unshift({ open, close, high: Math.max(open, close) * (1 + Math.abs(b) * wick), low: Math.min(open, close) * (1 - Math.abs(c) * wick), volume: minutes * 9e4 * jump * (0.25 + Math.abs(d) + Math.abs(a) * 0.6) });
    close = open;
  }
  return out;
}

interface Desk {
  /** How often the prices have moved. */
  n: number;
  /** For every coin, its candles for every span. The last candle of each is still being made. */
  charts: Record<Span, Candle[]>[];
  cash: number;
  held: number[];
  orders: Order[];
}
type Act = { do: "tick"; moves: number[] } | { do: "place"; order: Omit<Order, "id" | "open"> } | { do: "cancel"; id: number };
const priceOf = (desk: Desk, coin: number) => desk.charts[coin]!["1h"].at(-1)!.close;

/** Money and coins are put aside when an order is placed, and change hands when the price gets there. */
function run(desk: Desk, act: Act): Desk {
  const own = (coin: number, by: number) => desk.held.map((n, i) => (i === coin ? n + by : n));
  if (act.do === "place") {
    const { coin, side, price, size } = act.order;
    const now = priceOf(desk, coin);
    const open = side === "buy" ? price < now : price > now;
    const paid = open ? price : now;
    return {
      ...desk,
      cash: desk.cash + (side === "buy" ? -paid * size : open ? 0 : paid * size),
      held: own(coin, side === "sell" ? -size : open ? 0 : size),
      orders: [{ ...act.order, price: paid, open, id: (desk.orders[0]?.id ?? 0) + 1 }, ...desk.orders],
    };
  }
  if (act.do === "cancel") {
    const order = desk.orders.find((o) => o.id === act.id);
    if (!order?.open) return desk;
    return { ...desk, cash: desk.cash + (order.side === "buy" ? order.price * order.size : 0), held: own(order.coin, order.side === "sell" ? order.size : 0), orders: desk.orders.filter((o) => o !== order) };
  }
  const charts = desk.charts.map((spans, i) => {
    const move = 1 + act.moves[i]!;
    return Object.fromEntries(
      Object.entries(spans).map(([span, list]) => {
        const last = list.at(-1)!;
        const close = last.close * move;
        return [span, [...list.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close), volume: last.volume * 1.004 }]];
      }),
    ) as Record<Span, Candle[]>;
  });
  const next = { ...desk, n: desk.n + 1, charts, held: [...desk.held] };
  next.orders = desk.orders.map((o) => {
    if (!o.open || (o.side === "buy" ? priceOf(next, o.coin) > o.price : priceOf(next, o.coin) < o.price)) return o;
    if (o.side === "buy") next.held[o.coin]! += o.size;
    else next.cash += o.price * o.size;
    return { ...o, open: false };
  });
  return next;
}

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}K`);
const coins = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : n >= 1 ? 2 : 4 });
/** The same number of decimals all the way down a column. */
const lot = (n: number, now: number) => {
  const digits = now < 10 ? 0 : now < 1000 ? 2 : 4;
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
};
const dollars = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: n < 10 ? 4 : 2 });
const plain = (n: number, digits: number) => String(Number(n.toFixed(digits)));
const typed = (text: string) => /^\d{0,9}(\.\d{0,6})?$/.test(text);

function useSize(start: [number, number]) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState(start);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => entry && setSize([Math.max(120, Math.round(entry.contentRect.width)), Math.max(120, Math.round(entry.contentRect.height))]));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, ...size] as const;
}

const panel = "rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]";
const quiet = "text-muted-foreground";
const toneOf = (up: boolean) => (up ? "text-success" : "text-destructive");
const sideOf = (side: Side) => toneOf(side === "buy");
const signed = (n: number, text: string) => `${n < 0 ? "−" : "+"}${text}`;

/** A small exchange: pick a coin, read the book, place an order and watch it fill. */
export function MarketTerminal({ tickers, cash, className }: MarketTerminalProps) {
  const [on, setOn] = React.useState(() => Math.max(0, tickers.findIndex((t) => t.sign === "SOL")));
  const [span, setSpan] = React.useState<Span>("1h");
  const [view, setView] = React.useState<"candles" | "line" | "depth">("candles");
  const [picking, setPicking] = React.useState(false);
  const [desk, act] = React.useReducer(run, null, () => ({
    n: 0,
    charts: tickers.map((t, i) => Object.fromEntries(SPANS.map((s, k) => [s.value, past(t, i * 1000 + k * 200 + 7, s.far, s.minutes)])) as Record<Span, Candle[]>),
    cash,
    held: tickers.map(() => 0),
    orders: [],
  }));

  React.useEffect(() => {
    const timer = setInterval(() => act({ do: "tick", moves: tickers.map((t) => (Math.random() - 0.497) * t.restless * 0.32) }), TICK);
    return () => clearInterval(timer);
  }, [tickers]);

  const t = tickers[on]!;
  const now = priceOf(desk, on);
  const candles = desk.charts[on]![span];
  /** The smallest step of the price. Cheap coins need finer ones. */
  const tick = Math.max(0.0001, 10 ** (Math.floor(Math.log10(t.price)) - 4));
  const digits = Math.max(0, Math.round(-Math.log10(tick)));
  const show = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const day = desk.charts[on]!["1h"].slice(-24);
  const change = now - day[0]!.open;
  const facts: [string, React.ReactNode][] = [
    ["24h change", <span key="change" className={toneOf(change >= 0)}>{signed(change, show(Math.abs(change)))} {signed(change, `${Math.abs((change / day[0]!.open) * 100).toFixed(2)}%`)}</span>],
    ["24h high", show(Math.max(...day.map((c) => c.high)))],
    ["24h low", show(Math.min(...day.map((c) => c.low)))],
    ["24h volume", `$${short(sum(day.map((c) => c.volume)))}`],
  ];
  const [draft, setDraft] = React.useState<{ price: string; size: string }>({ price: plain(t.price, digits), size: "" });
  const choose = (i: number) => {
    const next = tickers[i]!;
    setOn(i);
    setPicking(false);
    setDraft({ price: plain(priceOf(desk, i), Math.max(0, Math.round(-Math.log10(Math.max(0.0001, 10 ** (Math.floor(Math.log10(next.price)) - 4)))))), size: "" });
  };

  return (
    <div data-slot="market-terminal" className={cn("@container h-full w-full overflow-y-auto bg-ground p-2 text-left text-sm text-fg @sm:p-3", scrolls, className)}>
      <div className="grid min-h-full gap-2 @2xl:grid-cols-2 @2xl:gap-3 @5xl:h-full @5xl:min-h-[41rem] @5xl:grid-cols-[minmax(0,1fr)_16.5rem_17rem] @5xl:grid-rows-[auto_minmax(0,1fr)_auto]">
        <header className={cn(panel, "flex min-w-0 items-center gap-x-6 overflow-x-auto p-2.5 pr-5 [scrollbar-width:none] @2xl:col-span-2")}>
          <Popover
            open={picking}
            onOpenChange={setPicking}
            align="start"
            className="w-68 p-1.5"
            content={
              <ul className="m-0 list-none p-0">
                {tickers.map((x, i) => {
                  const list = desk.charts[i]!["1h"];
                  const from = list.at(-24)!.open;
                  const by = ((priceOf(desk, i) - from) / from) * 100;
                  return (
                    <li key={x.sign}>
                      <button type="button" aria-pressed={on === i} onClick={() => choose(i)} className={cn("flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 py-2 text-left text-fg outline-none transition-colors focus-visible:bg-accent", on === i ? "bg-accent" : "hover:bg-accent/60")}>
                        <span className="shrink-0 [&_svg]:size-7">{x.mark}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{x.sign}</span>
                          <span className={cn("block truncate text-xs", quiet)}>{x.name}</span>
                        </span>
                        <span className="text-right text-[13px] tabular-nums">
                          <span className="block">{dollars(priceOf(desk, i))}</span>
                          <span className={cn("block text-xs", toneOf(by >= 0))}>{signed(by, `${Math.abs(by).toFixed(2)}%`)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            }
          >
            <button type="button" aria-label={`${t.name}. Change the coin`} className="flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border-0 bg-transparent pr-3 pl-1.5 text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-accent [&_svg]:shrink-0">
              <span className="[&_svg]:size-7">{t.mark}</span>
              <span className="text-[17px] font-semibold tracking-[-0.02em]">
                {t.sign}
                <span className={cn("font-normal", quiet)}>/USD</span>
              </span>
              <CaretDownIcon weight="bold" className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", picking && "rotate-180")} />
            </button>
          </Popover>
          <strong className={cn("shrink-0 text-xl font-semibold tracking-[-0.03em] tabular-nums", toneOf(change >= 0))}>{show(now)}</strong>
          <dl className="m-0 flex shrink-0 gap-6">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className={cn("text-xs", quiet)}>{name}</dt>
                <dd className="m-0 text-[13px] font-medium whitespace-nowrap tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <section aria-label="Chart" className={cn(panel, "flex min-w-0 flex-col p-2.5 @2xl:col-span-2 @5xl:col-span-1")}>
          <div className="flex items-center justify-between gap-2">
            <Choice label="Show" value={view === "depth" ? "depth" : "chart"} onValueChange={(v) => setView(v === "depth" ? "depth" : "candles")} options={[{ value: "chart", label: "Chart" }, { value: "depth", label: "Depth" }]} />
            {view === "depth" ? null : (
              <div className="flex min-w-0 items-center gap-1.5">
                <Choice label="One candle is" value={span} onValueChange={setSpan} options={SPANS} />
                <Btn size="icon" aria-label={view === "line" ? "Show candles" : "Show a line"} onClick={() => setView(view === "line" ? "candles" : "line")}>
                  {view === "line" ? <Candles /> : <ChartLineIcon weight="bold" className="size-4" />}
                </Btn>
              </div>
            )}
          </div>
          {view === "depth" ? (
            <Depth now={now} tick={tick} show={show} seed={on} n={desk.n} />
          ) : (
            <Chart candles={candles} minutes={SPANS.find((s) => s.value === span)!.minutes} line={view === "line"} show={show} label={`${t.sign}/USD · ${span}`} orders={desk.orders.filter((o) => o.open && o.coin === on)} />
          )}
        </section>

        <Book key={t.sign} now={now} tick={tick} seed={on} n={desk.n} sign={t.sign} up={(candles.at(-1)?.close ?? 0) >= (candles.at(-1)?.open ?? 0)} className="@5xl:row-span-2" onPick={(price) => setDraft((d) => ({ ...d, price: plain(price, digits) }))} />

        <Ticket ticker={t} coin={on} now={now} digits={digits} tick={tick} cash={desk.cash} held={desk.held[on]!} draft={draft} onDraft={setDraft} onPlace={(order) => act({ do: "place", order })} className="@5xl:col-start-3 @5xl:row-span-3 @5xl:row-start-1" />

        <Orders tickers={tickers} orders={desk.orders} onCancel={(id) => act({ do: "cancel", id })} className="@2xl:col-span-2 @5xl:col-span-1" />
      </div>
    </div>
  );
}

const Candles = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-4">
    <path d="M4.25 1.5a.75.75 0 0 1 1.5 0V3A1.25 1.25 0 0 1 7 4.25v6A1.25 1.25 0 0 1 5.75 11.500v2a.75.75 0 0 1-1.5 0v-2A1.25 1.25 0 0 1 3 10.250v-6A1.25 1.25 0 0 1 4.250 3ZM10.250 3.500a.75.75 0 0 1 1.500 0v2A1.25 1.25 0 0 1 13 6.750v4.500a1.250 1.250 0 0 1-1.250 1.250v2a.75.75 0 0 1-1.500 0v-2A1.250 1.250 0 0 1 9 11.250v-4.500A1.250 1.250 0 0 1 10.250 5.500Z" />
  </svg>
);

/** Candles or a line, the volume under them, the average of the last 20, and your waiting orders. */
function Chart({ candles: all, minutes, line, show, label, orders }: { candles: Candle[]; minutes: number; line: boolean; show: (n: number) => string; label: string; orders: Order[] }) {
  const [ref, width, height] = useSize([600, 380]);
  const [at, setAt] = React.useState<{ i: number; y: number } | null>(null);
  const wide = width - AXIS;
  const count = Math.min(COUNT - 20, Math.max(24, Math.floor(wide / 7.5)));
  const candles = all.slice(-count);
  const step = wide / count;
  const [bars, floor] = [Math.round(height * 0.17), height - FOOT];
  const [roof, base] = [34, floor - bars - 14];
  const top = Math.max(...candles.map((c) => c.high));
  const low = Math.min(...candles.map((c) => c.low));
  const y = (v: number) => Math.round((base - ((v - low) / (top - low || 1)) * (base - roof)) * 10) / 10;
  const x = (i: number) => Math.round((i + 0.5) * step * 10) / 10;
  const most = Math.max(...candles.map((c) => c.volume));
  const mean = candles.map((_, i) => sum(all.slice(all.length - count + i - 19, all.length - count + i + 1).map((c) => c.close)) / 20);
  const path = (list: number[]) => list.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("");
  const last = candles.at(-1)!;
  const seen = candles[at?.i ?? count - 1] ?? last;
  const rise = last.close >= last.open;
  const time = (i: number) => new Date(END - (count - 1 - i) * minutes * 60_000);
  const every = Math.max(1, Math.round(count / Math.max(3, Math.floor(wide / 110))));
  const word = (date: Date) => (minutes >= 240 || (date.getUTCHours() === 0 && !date.getUTCMinutes()) ? date.toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" }) : date.toISOString().slice(11, 16));
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const k = width / box.width;
        const i = Math.floor(((e.clientX - box.left) * k) / step);
        setAt(i >= 0 && i < count ? { i, y: (e.clientY - box.top) * k } : null);
      }}
      onPointerLeave={() => setAt(null)}
      className="relative mt-2 h-72 min-h-0 cursor-crosshair touch-pan-y overflow-hidden @5xl:h-auto @5xl:flex-1"
    >
      <p className={cn("pointer-events-none absolute top-1.5 left-1.5 z-1 m-0 flex flex-wrap gap-x-3 text-xs tabular-nums", quiet)}>
        <span className="font-medium text-fg">{label}</span>
        {(["open", "high", "low", "close"] as const).map((key) => (
          <span key={key} className={key === "open" || key === "close" ? undefined : "@max-md:hidden"}>
            {key[0]!.toUpperCase()} <span className={toneOf(seen.close >= seen.open)}>{show(seen[key])}</span>
          </span>
        ))}
      </p>
      <svg width={width} height={height} role="img" aria-label={`${label}, from ${show(candles[0]!.open)} to ${show(last.close)}`} className="absolute inset-0 block">
        {Array.from({ length: 5 }, (_, k) => low + ((top - low) * (k + 0.4)) / 4.8).map((v, k) => (
          <g key={k}>
            <line x2={wide} y1={y(v)} y2={y(v)} stroke="var(--line)" />
            {Math.abs(y(v) - y(last.close)) > 15 ? <text x={wide + 8} y={y(v)} dy="0.35em" className="fill-muted-foreground text-[11px] tabular-nums">{show(v)}</text> : null}
          </g>
        ))}
        {candles.map((c, i) =>
          (count - 1 - i) % every === Math.floor(every / 2) ? (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={roof} y2={floor} stroke="var(--line)" />
              <text x={x(i)} y={height - 7} textAnchor="middle" className="fill-muted-foreground text-[11px] tabular-nums">{word(time(i))}</text>
            </g>
          ) : null,
        )}
        {candles.map((c, i) => {
          const tall = Math.max(1.5, (c.volume / most) * bars);
          const color = c.close >= c.open ? "var(--success)" : "var(--destructive)";
          return (
            <g key={i} fill={color}>
              <rect x={x(i) - step * 0.36} y={floor - tall} width={step * 0.72} height={tall} opacity="0.38" />
              {line ? null : (
                <>
                  <rect x={x(i) - 0.6} y={y(c.high)} width="1.2" height={Math.max(1, y(c.low) - y(c.high))} />
                  <rect x={x(i) - step * 0.36} y={y(Math.max(c.open, c.close))} width={step * 0.72} height={Math.max(1.5, Math.abs(y(c.open) - y(c.close)))} rx="1" />
                </>
              )}
            </g>
          );
        })}
        <path d={path(mean)} fill="none" stroke="var(--brand)" strokeWidth="1.5" strokeLinejoin="round" opacity={line ? 0.4 : 0.9} />
        {line ? <path d={path(candles.map((c) => c.close))} fill="none" stroke="var(--fg)" strokeWidth="2" strokeLinejoin="round" /> : null}
        {orders.map((o) => (
          <g key={o.id} transform={`translate(0 ${Math.min(base + 8, Math.max(roof - 8, y(o.price)))})`} className={sideOf(o.side)}>
            <line x2={wide} stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 4" />
            <rect x="6" y="-9" width={o.side === "buy" ? 34 : 32} height="18" rx="5" fill="currentColor" />
            <text x={o.side === "buy" ? 23 : 22} dy="0.35em" textAnchor="middle" fill="var(--bg)" className="text-[11px] font-semibold">{o.side === "buy" ? "Buy" : "Sell"}</text>
          </g>
        ))}
        <g className={cn("transition-transform duration-300 motion-reduce:transition-none", toneOf(rise))} style={{ transform: `translateY(${y(last.close)}px)` }}>
          <line x2={wide} stroke="currentColor" strokeDasharray="2 3" />
          <rect x={wide} y="-10" width={AXIS} height="20" rx="5" fill="currentColor" />
          <text x={wide + 8} dy="0.35em" fill="var(--bg)" className="text-[11px] font-semibold tabular-nums">{show(last.close)}</text>
        </g>
        {at ? (
          <g>
            <path d={`M${x(at.i)} ${roof}V${floor}M0 ${at.y}H${wide}`} stroke="var(--fg)" strokeDasharray="3 4" opacity="0.4" />
            {at.y > roof - 10 && at.y < base + 10 ? (
              <>
                <rect x={wide} y={at.y - 10} width={AXIS} height="20" rx="5" fill="var(--bg)" stroke="var(--line-strong)" />
                <text x={wide + 8} y={at.y} dy="0.35em" fill="var(--fg)" className="text-[11px] font-semibold tabular-nums">{show(low + ((base - at.y) / (base - roof)) * (top - low))}</text>
              </>
            ) : null}
          </g>
        ) : null}
        <text x="6" y={floor - bars - 2} className="fill-muted-foreground text-[11px] tabular-nums">Volume ${short(seen.volume)}</text>
      </svg>
    </div>
  );
}

/** What is waiting on one side of the price, nearest first. Sizes change a little all the time, but keep their place. */
function levels(side: Side, now: number, grain: number, rows: number, seed: number, n: number) {
  const way = side === "buy" ? -1 : 1;
  const first = (side === "buy" ? Math.floor(now / grain - 0.2) : Math.ceil(now / grain + 0.2)) * grain;
  let total = 0;
  return Array.from({ length: rows }, (_, i) => {
    const k = i * 7 + seed * 31 + (side === "buy" ? 400 : 0);
    const size = ((900 + 26_000 * Math.abs(noise(k)) ** 1.7 + i * 900) * (1 + 0.12 * noise(k + Math.floor((n + i) / 3)))) / now;
    total += size;
    return { price: first + way * i * grain, size, total };
  });
}

function Book({ now, tick, seed, n, sign, up, onPick, className }: { now: number; tick: number; seed: number; n: number; sign: string; up: boolean; onPick: (price: number) => void; className?: string }) {
  const [tab, setTab] = React.useState<"book" | "trades">("book");
  const [zoom, setZoom] = React.useState(1);
  const grains = [1, 5, 10, 50];
  const grain = tick * grains[zoom]!;
  const digits = Math.max(0, Math.round(-Math.log10(tick)));
  const show = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const [asks, bids] = (["sell", "buy"] as const).map((side) => levels(side, now, grain, 16, seed, n)) as [ReturnType<typeof levels>, ReturnType<typeof levels>];
  const most = Math.max(asks[11]!.total, bids[11]!.total);
  const row = "grid h-6 w-full grid-cols-[1.1fr_1fr_1fr] items-center px-3 text-xs tabular-nums";
  const rows = (side: Side, list: typeof asks) => (
    <ul className={cn("m-0 flex min-h-0 list-none overflow-hidden p-0 @5xl:flex-1 @max-5xl:[&>li:nth-child(n+8)]:hidden", side === "sell" ? "flex-col-reverse" : "flex-col")}>
      {list.map((level, i) => (
        <li key={i} className="shrink-0">
          <button type="button" aria-label={`Use the price ${show(level.price)}`} onClick={() => onPick(level.price)} className={cn(row, "relative isolate cursor-pointer border-0 bg-transparent text-right text-fg outline-none hover:bg-accent focus-visible:bg-accent")}>
            <span aria-hidden="true" className={cn("absolute inset-y-0 right-0 -z-10 transition-[width] duration-300 motion-reduce:transition-none", side === "buy" ? "bg-success/12" : "bg-destructive/12")} style={{ width: `${Math.min(100, (level.total / most) * 82)}%` }} />
            <span aria-hidden="true" className={cn("absolute inset-y-0 right-0 -z-10 transition-[width] duration-300 motion-reduce:transition-none", side === "buy" ? "bg-success/24" : "bg-destructive/24")} style={{ width: `${Math.min(100, (level.size / most) * 82)}%` }} />
            <span className={cn("text-left", sideOf(side))}>{show(level.price)}</span>
            <span>{lot(level.size, now)}</span>
            <span>{lot(level.total, now)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Order book" className={cn(panel, "flex min-w-0 flex-col overflow-hidden pb-2.5", className)}>
      <div className="flex items-center justify-between gap-2 p-2.5">
        <Choice label="Show" value={tab} onValueChange={setTab} options={[{ value: "book", label: "Book" }, { value: "trades", label: "Trades" }]} />
        {tab === "book" ? (
          <div className="flex items-center text-xs tabular-nums">
            <Btn tone="quiet" size="icon" aria-label="Finer steps" disabled={!zoom} onClick={() => setZoom(zoom - 1)} className="size-7"><MinusIcon weight="bold" className="size-3" /></Btn>
            {plain(grain, digits)}
            <Btn tone="quiet" size="icon" aria-label="Coarser steps" disabled={zoom === grains.length - 1} onClick={() => setZoom(zoom + 1)} className="size-7"><PlusIcon weight="bold" className="size-3" /></Btn>
          </div>
        ) : null}
      </div>
      <div className={cn(row, "text-right", quiet)}>
        <span className="text-left">Price (USD)</span>
        <span>Size ({sign})</span>
        <span>{tab === "book" ? "Total" : "Time"}</span>
      </div>
      {tab === "book" ? (
        <>
          {rows("sell", asks)}
          <p className={cn("m-0 px-3 py-1.5 text-[17px] font-semibold tracking-[-0.02em] tabular-nums", toneOf(up))}>{show(now)}</p>
          {rows("buy", bids)}
        </>
      ) : (
        <ul className="m-0 min-h-0 flex-1 list-none overflow-hidden p-0 @max-5xl:max-h-96">
          {Array.from({ length: 30 }, (_, i) => {
            const k = n + 40 - i;
            const side = noise(k * 3 + seed) > -0.05 ? "buy" : "sell";
            const date = new Date(END + (k - 40) * 1000 - i * 4000);
            return (
              <li key={k} className={cn(row, "text-right")}>
                <span className={cn("text-left", sideOf(side))}>{show(now * (1 + noise(k + seed) * 0.0002))}</span>
                <span>{lot((200 + 9000 * Math.abs(noise(k + 0.5)) ** 2) / now, now)}</span>
                <span className={quiet}>{date.toISOString().slice(11, 19)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** How much you would have to buy or sell to move the price. */
function Depth({ now, tick, show, seed, n }: { now: number; tick: number; show: (v: number) => string; seed: number; n: number }) {
  const [ref, width, height] = useSize([600, 380]);
  const rows = 44;
  const [asks, bids] = (["sell", "buy"] as const).map((side) => levels(side, now, tick * 10, rows, seed, n)) as [ReturnType<typeof levels>, ReturnType<typeof levels>];
  const most = Math.max(asks.at(-1)!.total, bids.at(-1)!.total) * 1.08;
  const floor = height - FOOT;
  const area = (list: typeof asks, way: 1 | -1) => {
    const x = (i: number) => (width / 2 + way * (4 + (i / rows) * (width / 2 - 4))).toFixed(1);
    const y = (v: number) => (floor - (v / most) * (floor - 20)).toFixed(1);
    return `M${x(0)} ${floor}V${y(list[0]!.total)}${list.map((l, i) => `V${y(l.total)}H${x(i + 1)}`).join("")}`;
  };
  return (
    <div ref={ref} className="relative mt-2 h-72 min-h-0 overflow-hidden @5xl:h-auto @5xl:flex-1">
      <svg width={width} height={height} role="img" aria-label={`Buyers and sellers around ${show(now)}`} className="absolute inset-0 block">
        {([["buy", bids, -1], ["sell", asks, 1]] as const).map(([side, list, way]) => {
          const d = area(list, way);
          return (
            <g key={side} className={sideOf(side)}>
              <path d={`${d}V${floor}Z`} fill="currentColor" opacity="0.14" />
              <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
              <text x={way < 0 ? 6 : width - 6} y={height - 7} textAnchor={way < 0 ? "start" : "end"} className="fill-muted-foreground text-[11px] tabular-nums">{show(list.at(-1)!.price)}</text>
            </g>
          );
        })}
        <text x={width / 2} y={height - 7} textAnchor="middle" className="fill-fg text-[11px] font-semibold tabular-nums">{show(now)}</text>
      </svg>
    </div>
  );
}

const STOPS = [0, 25, 50, 75, 100];
function Ticket({ ticker, coin, now, digits, tick, cash, held, draft, onDraft, onPlace, className }: { ticker: MarketTicker; coin: number; now: number; digits: number; tick: number; cash: number; held: number; draft: { price: string; size: string }; onDraft: (draft: { price: string; size: string }) => void; onPlace: (order: Omit<Order, "id" | "open">) => void; className?: string }) {
  const [side, setSide] = React.useState<Side>("buy");
  const [kind, setKind] = React.useState<"limit" | "market">("limit");
  const price = kind === "market" ? now : Number(draft.price) || 0;
  const size = Number(draft.size) || 0;
  const most = side === "buy" ? (price ? (cash * 0.998) / price : 0) : held;
  const part = most ? Math.min(100, Math.round((size / most) * 100)) : 0;
  const can = size > 0 && price > 0 && size <= (side === "buy" ? cash / price : held) + 1e-9;
  const setSize = (n: number) => onDraft({ ...draft, size: n ? plain(Math.floor(n * 1e4) / 1e4, 4) : "" });
  const field = "flex h-12 items-center gap-2 rounded-2xl bg-accent pr-3 pl-4 transition-colors focus-within:bg-brand/12 [&_svg]:size-6";
  const input = "min-w-0 flex-1 border-0 bg-transparent p-0 text-base font-medium text-fg tabular-nums outline-none placeholder:text-muted-foreground";
  const dollar = <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-success text-[13px] font-semibold text-bg">$</span>;
  const link = "cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-brand-text outline-none hover:text-fg focus-visible:text-fg";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!can) return;
        onPlace({ coin, side, price, size });
        onDraft({ ...draft, size: "" });
      }}
      className={cn(panel, "flex min-w-0 flex-col p-3", className)}
    >
      <div role="group" aria-label="Side" className="flex rounded-full bg-accent p-1">
        {(["buy", "sell"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)} className={cn("h-10 flex-1 cursor-pointer rounded-full border-0 text-sm font-semibold outline-none transition-[background-color,color,scale] active:scale-[0.97] motion-reduce:active:scale-100", side === s ? cn(sideOf(s), s === "buy" ? "bg-success/18" : "bg-destructive/18") : "bg-transparent text-muted-foreground hover:text-fg focus-visible:text-fg")}>
            {s === "buy" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>
      <Choice label="Kind of order" value={kind} onValueChange={setKind} className="mt-2.5 flex" options={[{ value: "limit", label: "Limit" }, { value: "market", label: "Market" }]} />

      <p className={cn("mt-3.5 mb-0 flex justify-between text-xs", quiet)}>
        Available
        <span className="font-medium text-fg tabular-nums">{side === "buy" ? `$${money(cash)}` : `${coins(held)} ${ticker.sign}`}</span>
      </p>
      <div className={cn("mt-3 mb-1.5 flex justify-between text-xs", quiet)}>
        <span>Price</span>
        {kind === "limit" ? (
          <span className="flex gap-3">
            <button type="button" className={link} onClick={() => onDraft({ ...draft, price: plain(now, digits) })}>Mid</button>
            <button type="button" className={link} onClick={() => onDraft({ ...draft, price: plain(now + (side === "buy" ? -tick : tick), digits) })}>Best</button>
          </span>
        ) : null}
      </div>
      <label className={field}>
        {kind === "limit" ? <input inputMode="decimal" aria-label="Price in dollars" value={draft.price} onChange={(e) => typed(e.target.value) && onDraft({ ...draft, price: e.target.value })} className={input} /> : <span className={cn("flex-1 text-base", quiet)}>Best price now</span>}
        {dollar}
      </label>
      <span className={cn("mt-3 mb-1.5 text-xs", quiet)}>Quantity</span>
      <label className={field}>
        <input inputMode="decimal" aria-label={`Quantity of ${ticker.name}`} placeholder="0" value={draft.size} onChange={(e) => typed(e.target.value) && onDraft({ ...draft, size: e.target.value })} className={input} />
        {ticker.mark}
      </label>
      <Slider.Root value={part} onValueChange={(v) => setSize((most * (v as number)) / 100)} step={1} disabled={!most} thumbAlignment="edge" className="mt-2 px-0.5">
        <Slider.Control className="flex h-8 cursor-pointer touch-none items-center select-none data-[disabled]:cursor-default">
          <Slider.Track className="h-1 w-full rounded-full bg-line-strong">
            <Slider.Indicator className="rounded-full bg-brand" />
            {STOPS.map((stop) => <span key={stop} aria-hidden="true" className={cn("absolute top-1/2 size-2 -translate-1/2 rounded-full", stop <= part && part ? "bg-brand" : "bg-[color-mix(in_oklab,var(--fg)_24%,var(--bg))]")} style={{ left: `calc(${stop}% + ${(0.5 - stop / 100) * 16}px)` }} />)}
            <Slider.Thumb getAriaLabel={() => "Part of what you have"} getAriaValueText={(_, v) => `${v}%`} className="size-4 cursor-grab rounded-full bg-white shadow-[0_1px_5px_rgb(0_0_0/.35)] outline-none transition-[scale] hover:scale-115 has-[:focus-visible]:scale-125 data-[dragging]:cursor-grabbing motion-reduce:transition-none" />
          </Slider.Track>
        </Slider.Control>
        <div className={cn("-mt-1 flex justify-between text-xs tabular-nums", quiet)}>
          <span>{part}%</span>
          <span>100%</span>
        </div>
      </Slider.Root>
      <span className={cn("mt-3 mb-1.5 text-xs", quiet)}>Order value</span>
      <label className={field}>
        <input inputMode="decimal" aria-label="Order value in dollars" placeholder="0" value={size ? plain(size * price, 2) : ""} onChange={(e) => typed(e.target.value) && price && setSize(Number(e.target.value) / price)} className={input} />
        {dollar}
      </label>
      <Btn type="submit" tone="solid" aria-disabled={!can} className={cn("mt-4 h-12 w-full rounded-full text-sm font-semibold", !can && "cursor-default")}>
        {size > 0 && !can ? (side === "buy" ? "Not enough money" : `You have ${coins(held)} ${ticker.sign}`) : `${side === "buy" ? "Buy" : "Sell"} ${ticker.sign}`}
      </Btn>
      <p className={cn("mt-2.5 mb-0 text-center text-xs", quiet)}>{kind === "limit" ? "It waits until the price gets there." : "It is filled right away."}</p>
    </form>
  );
}

function Orders({ tickers, orders, onCancel, className }: { tickers: MarketTicker[]; orders: Order[]; onCancel: (id: number) => void; className?: string }) {
  const [tab, setTab] = React.useState<"open" | "done">("open");
  const [waiting, filled] = [orders.filter((o) => o.open), orders.filter((o) => !o.open)];
  const list = tab === "open" ? waiting : filled;
  return (
    <section aria-label="Your orders" className={cn(panel, "flex h-40 min-w-0 flex-col p-2.5", className)}>
      <Choice label="Show" value={tab} onValueChange={setTab} className="self-start" options={[{ value: "open", label: `Open ${waiting.length || ""}` }, { value: "done", label: `Filled ${filled.length || ""}` }]} />
      <ul aria-live="polite" className={cn("m-0 mt-1.5 min-h-0 flex-1 list-none overflow-y-auto p-0", scrolls)}>
        {list.map((o) => (
          <li key={o.id} className="flex h-9 items-center gap-2.5 rounded-xl px-2 text-[13px] tabular-nums hover:bg-accent/60">
            <span className="[&_svg]:size-5">{tickers[o.coin]!.mark}</span>
            <span className={cn("font-semibold", sideOf(o.side))}>{o.side === "buy" ? "Buy" : "Sell"}</span>
            <span>
              {coins(o.size)} {tickers[o.coin]!.sign}
            </span>
            <span className={quiet}>at ${dollars(o.price)}</span>
            <span className="ml-auto">${money(o.size * o.price)}</span>
            {o.open ? <Btn tone="quiet" size="icon" aria-label="Cancel this order" onClick={() => onCancel(o.id)} className="size-7"><XIcon weight="bold" className="size-3.5" /></Btn> : null}
          </li>
        ))}
        {list.length ? null : <li className={cn("px-2 pt-2 text-[13px]", quiet)}>{tab === "open" ? "No orders waiting. Press a price in the book to start one." : "Nothing filled yet. That is often the best trade."}</li>}
      </ul>
    </section>
  );
}
