"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, PlusIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Choice, Spin, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InvoiceLine {
  id: number;
  what: string;
  count: number;
  price: number;
}

export interface Invoice {
  number: string;
  to: string;
  address: string;
  /** Days until it should be paid. */
  days: number;
  /** Tax, such as 0.25. */
  tax: number;
  lines: InvoiceLine[];
  note: string;
}

export interface InvoiceStudioProps {
  /** Your name on the paper. */
  from: { name: string; address: string; logo?: React.ReactNode };
  value: Invoice;
  onChange: (invoice: Invoice) => void;
  /** The day on the paper. */
  date: Date;
  currency?: string;
  onSend: (invoice: Invoice) => Promise<void>;
  className?: string;
}

/** What you type on the left is on the paper before you let go of the key. */
export function InvoiceStudio({ from, value, onChange, date, currency = "USD", onSend, className }: InvoiceStudioProps) {
  const spring = useSettle();
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle");
  const [side, setSide] = React.useState<"write" | "paper">("write");
  const [over, setOver] = React.useState<number | null>(null);
  const set = (next: Partial<Invoice>) => {
    onChange({ ...value, ...next });
    setState("idle");
  };
  const line = (id: number, next: Partial<InvoiceLine>) => set({ lines: value.lines.map((l) => (l.id === id ? { ...l, ...next } : l)) });
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency });
  const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const net = value.lines.reduce((n, l) => n + l.count * l.price, 0);
  const label = "mb-1.5 block text-[13px] text-muted-foreground";
  const small = "h-10 min-w-0 rounded-xl border-0 bg-accent px-3 text-base text-fg outline-none transition-colors placeholder:text-muted-foreground focus:bg-brand/10 sm:text-sm";
  return (
    <div data-slot="invoice-studio" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 px-6 pt-5 pb-3">
          <h1 className="m-0 mr-auto text-xl font-semibold tracking-[-0.025em]">Invoice {value.number}</h1>
          <Choice
            label="Side"
            value={side}
            onValueChange={setSide}
            className="@2xl:hidden"
            options={[
              { value: "write", label: "Write" },
              { value: "paper", label: "Paper" },
            ]}
          />
          <Btn
            tone="solid"
            disabled={state !== "idle" || !net}
            onClick={async () => {
              setState("busy");
              await onSend(value);
              setState("sent");
            }}
            className={cn("h-10 min-w-24 px-4", state !== "idle" && "disabled:opacity-100")}
          >
            <Swap id={state}>
              {state === "busy" ? (
                <Spin />
              ) : state === "sent" ? (
                <>
                  <CheckIcon weight="bold" className="size-4" /> Sent
                </>
              ) : (
                "Send it"
              )}
            </Swap>
          </Btn>
        </header>
        <div className="flex min-h-0 flex-1 gap-3 px-3 pb-3">
          <form onSubmit={(e) => e.preventDefault()} className={cn("min-w-0 flex-1 overflow-y-auto rounded-3xl bg-bg p-5 shadow-[var(--shadow-tactile-surface)] @4xl:p-7", side === "paper" && "hidden @2xl:block")}>
            <label>
              <span className={label}>For</span>
              <input value={value.to} onChange={(e) => set({ to: e.target.value })} className={cn(small, "w-full")} />
            </label>
            <label className="mt-4 block">
              <span className={label}>Where they are</span>
              <input value={value.address} onChange={(e) => set({ address: e.target.value })} className={cn(small, "w-full")} />
            </label>
            <div className="mt-6 flex items-center justify-between">
              <h2 className="m-0 text-[13px] font-normal text-muted-foreground">What for</h2>
              <span className="text-[13px] text-muted-foreground tabular-nums">{value.lines.length} lines</span>
            </div>
            <ul className="m-0 mt-1.5 list-none p-0">
              <AnimatePresence initial={false}>
                {value.lines.map((l) => (
                  <motion.li key={l.id} initial={{ height: 0, opacity: 0 }} animate={{ height: 48, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} onPointerEnter={() => setOver(l.id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(l.id)} onBlur={() => setOver(null)} className="overflow-hidden">
                    <div className="group flex items-center gap-1.5">
                      <input aria-label="What" placeholder="What was it?" value={l.what} onChange={(e) => line(l.id, { what: e.target.value })} className={cn(small, "flex-1")} />
                      <input aria-label="How many" inputMode="decimal" value={l.count || ""} onChange={(e) => line(l.id, { count: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} className={cn(small, "w-14 text-right tabular-nums")} />
                      <input aria-label="Price for one" inputMode="decimal" value={l.price || ""} onChange={(e) => line(l.id, { price: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} className={cn(small, "w-20 text-right tabular-nums")} />
                      <Btn size="icon" tone="quiet" aria-label={`Remove ${l.what || "line"}`} onClick={() => set({ lines: value.lines.filter((x) => x.id !== l.id) })}>
                        <XIcon weight="bold" className="size-3.5" />
                      </Btn>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Btn onClick={() => set({ lines: [...value.lines, { id: Math.max(0, ...value.lines.map((l) => l.id)) + 1, what: "", count: 1, price: 0 }] })} className="mt-1">
              <PlusIcon weight="bold" className="size-3.5" /> Add a line
            </Btn>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
              <div>
                <span className={label}>Pay within</span>
                <Choice label="Pay within" value={String(value.days)} onValueChange={(v) => set({ days: Number(v) })} options={["7", "14", "30"].map((d) => ({ value: d, label: `${d} days` }))} />
              </div>
              <div>
                <span className={label}>Tax</span>
                <Choice label="Tax" value={String(value.tax)} onValueChange={(v) => set({ tax: Number(v) })} options={["0", "0.1", "0.25"].map((t) => ({ value: t, label: `${Number(t) * 100}%` }))} />
              </div>
            </div>
            <label className="mt-5 block">
              <span className={label}>A last word</span>
              <textarea rows={2} value={value.note} onChange={(e) => set({ note: e.target.value })} className={cn(small, "h-auto w-full resize-none py-2.5 leading-relaxed")} />
            </label>
          </form>
          <div className={cn("hidden min-w-0 flex-1 overflow-y-auto rounded-3xl bg-tray p-5 @2xl:block @4xl:p-8", side === "paper" && "block")}>
            <article aria-label="The invoice as they will see it" className="mx-auto flex min-h-[34rem] max-w-md flex-col rounded-lg bg-white p-7 text-[13px] text-[#1b1b1f] shadow-[var(--shadow-tactile-raised)] @4xl:p-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
                    {from.logo}
                    {from.name}
                  </span>
                  <span className="mt-1 block text-[#6b6b76]">{from.address}</span>
                </div>
                <span className="text-right text-[#6b6b76] tabular-nums">
                  {value.number}
                  <br />
                  {day(date)}
                </span>
              </div>
              <p className="mt-9 mb-0 text-[#6b6b76]">For</p>
              <p className="m-0 min-h-5 text-base font-semibold tracking-[-0.01em]">{value.to}</p>
              <p className="m-0 min-h-5 text-[#6b6b76]">{value.address}</p>
              <table className="mt-8 w-full border-separate border-spacing-0 tabular-nums">
                <tbody>
                  {value.lines.map((l) => (
                    <tr key={l.id} className={cn("transition-colors duration-200", over === l.id && "bg-[#ecedfd]")}>
                      <td className="rounded-l-md py-1.5 pl-2 -indent-2">
                        <span className="pl-2">{l.what || <span className="text-[#a9a9b3]">Something</span>}</span>
                        {l.count === 1 ? null : <span className="text-[#6b6b76]"> × {l.count}</span>}
                      </td>
                      <td className="rounded-r-md py-1.5 pr-2 text-right">{money(l.count * l.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <dl className="m-0 mt-6 ml-auto grid w-52 grid-cols-2 gap-y-1.5 pr-2 text-right tabular-nums">
                <dt className="text-[#6b6b76]">Before tax</dt>
                <dd className="m-0">{money(net)}</dd>
                <dt className="text-[#6b6b76]">Tax {value.tax * 100}%</dt>
                <dd className="m-0">{money(net * value.tax)}</dd>
                <dt className="pt-2 text-base font-semibold">To pay</dt>
                <dd className="m-0 pt-2 text-base font-semibold">{money(net * (1 + value.tax))}</dd>
              </dl>
              <div className="mt-auto pt-9 text-[#6b6b76]">
                <p className="m-0">Please pay before {day(new Date(date.getTime() + value.days * 86_400_000))}.</p>
                <p className="mt-1 mb-0 text-[#1b1b1f]">{value.note}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
