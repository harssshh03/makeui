"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { BagSimpleIcon, CheckIcon, FunnelSimpleIcon, PlusIcon } from "@phosphor-icons/react";

import { Btn, Choice, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Product {
  id: string;
  name: string;
  by: string;
  price: number;
  image: string;
  /** What you can filter by. */
  mood: string;
  colour: string;
  /** Not in the shop right now. */
  gone?: boolean;
}

export interface ProductListingProps {
  title: string;
  products: Product[];
  onAdd?: (id: string) => void;
  className?: string;
}

/** Filters say how many are left before you press them, so you never end up with nothing. */
export function ProductListing({ title, products, onAdd, className }: ProductListingProps) {
  const spring = useSettle();
  const [mood, setMood] = React.useState<string[]>([]);
  const [colour, setColour] = React.useState<string[]>([]);
  const top = Math.max(...products.map((p) => p.price));
  const [most, setMost] = React.useState(top);
  const [sort, setSort] = React.useState<"new" | "low" | "high">("new");
  const [bag, setBag] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const fits = (p: Product, m = mood, c = colour) => (!m.length || m.includes(p.mood)) && (!c.length || c.includes(p.colour)) && p.price <= most;
  const shown = products.filter((p) => fits(p)).sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));
  const active = mood.length + colour.length + (most < top ? 1 : 0);
  const group = (name: string, all: string[], on: string[], set: (v: string[]) => void, count: (v: string) => number) => (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1 p-0 text-[13px] text-muted-foreground">{name}</legend>
      <div className="-mx-2.5 flex flex-wrap gap-0.5 @3xl:flex-col">
        {all.map((v) => {
          const yes = on.includes(v);
          const n = count(v);
          return (
            <button key={v} type="button" role="checkbox" aria-checked={yes} disabled={!n && !yes} onClick={() => set(yes ? on.filter((x) => x !== v) : [...on, v])} className={cn("flex h-9 cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2.5 text-left text-fg outline-none transition-colors focus-visible:bg-brand/12 disabled:cursor-default disabled:opacity-40", yes ? "bg-brand/12 text-brand-text" : "hover:bg-accent")}>
              <span className="flex-1">{v}</span>
              <span className={cn("text-[13px] tabular-nums", yes ? "text-brand-text" : "text-muted-foreground")}>{n}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
  return (
    <div data-slot="product-listing" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full flex-col">
        <header className="flex flex-wrap items-center gap-2 px-6 pt-5 pb-4">
          <h1 className="m-0 mr-auto text-xl font-semibold tracking-[-0.025em]">
            {title}{" "}
            <span aria-live="polite" className="ml-1 text-sm font-normal tracking-normal text-muted-foreground tabular-nums">
              {shown.length}
            </span>
          </h1>
          <Btn aria-expanded={open} onClick={() => setOpen(!open)} className="@3xl:hidden">
            <FunnelSimpleIcon weight="bold" className="size-4" /> Filter {active ? <span className="tabular-nums">{active}</span> : null}
          </Btn>
          <Choice
            label="Order"
            value={sort}
            onValueChange={setSort}
            options={[
              { value: "new", label: "New" },
              { value: "low", label: "Cheap first" },
              { value: "high", label: "Dear first" },
            ]}
          />
          <span role="status" className="relative grid size-9 place-items-center">
            <BagSimpleIcon className="size-5" />
            <span className="sr-only">{bag.length} in your bag</span>
            <AnimatePresence>
              {bag.length ? (
                <motion.span key={bag.length} aria-hidden="true" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.4, bounce: 0.5 }} className="absolute top-0 right-0 grid size-4.5 place-items-center rounded-full bg-[oklch(from_var(--brand)_0.54_c_h)] text-[11px] font-semibold text-white tabular-nums">
                  {bag.length}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </span>
        </header>
        <div className="flex min-h-0 flex-1 flex-col @3xl:flex-row">
          <aside aria-label="Filters" className={cn("hidden shrink-0 flex-col gap-6 overflow-y-auto px-6 pb-4 @3xl:flex @3xl:w-52", open && "flex")}>
            {group("Mood", [...new Set(products.map((p) => p.mood))], mood, setMood, (v) => products.filter((p) => fits(p, [v])).length)}
            {group("Colour", [...new Set(products.map((p) => p.colour))], colour, setColour, (v) => products.filter((p) => fits(p, mood, [v])).length)}
            <label>
              <span className="flex justify-between text-[13px] text-muted-foreground">
                Up to <b className="font-medium text-fg tabular-nums">${most}</b>
              </span>
              <input
                type="range"
                min={Math.min(...products.map((p) => p.price))}
                max={top}
                step={5}
                value={most}
                onChange={(e) => setMost(Number(e.target.value))}
                className="mt-3 block h-1.5 w-full cursor-pointer appearance-none rounded-full bg-accent outline-none [&::-moz-range-thumb]:size-4.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[var(--shadow-tactile-primary)] [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[var(--shadow-tactile-primary)] focus-visible:[&::-webkit-slider-thumb]:bg-brand"
              />
            </label>
            {active ? (
              <Btn
                onClick={() => {
                  setMood([]);
                  setColour([]);
                  setMost(top);
                }}
                className="self-start"
              >
                Show everything
              </Btn>
            ) : null}
          </aside>
          <ul className="m-0 grid min-h-0 flex-1 list-none auto-rows-min grid-cols-2 gap-x-3 gap-y-6 overflow-y-auto px-6 pt-0 pb-8 @3xl:pl-3 @4xl:grid-cols-3 @6xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((p) => {
                const has = bag.includes(p.id);
                return (
                  <motion.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring} className="group min-w-0">
                    <div className="relative overflow-hidden rounded-3xl bg-tray p-[9%] pb-[11%]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={`${p.name}, a print`} className={cn("aspect-[4/5] w-full rounded-[3px] bg-white object-cover p-[5%] shadow-[var(--shadow-tactile-raised)] transition-transform duration-500 ease-[cubic-bezier(.2,0,0,1)] [@media(hover:hover)]:group-hover:-translate-y-1 motion-reduce:transform-none", p.gone && "opacity-50")} />
                      <Btn
                        disabled={p.gone}
                        aria-label={p.gone ? `${p.name} is sold out` : has ? `Take ${p.name} out of the bag` : `Put ${p.name} in the bag`}
                        onClick={() => {
                          setBag(has ? bag.filter((x) => x !== p.id) : [...bag, p.id]);
                          if (!has) onAdd?.(p.id);
                        }}
                        className={cn("absolute right-2.5 bottom-2.5 size-10 rounded-2xl p-0 shadow-[var(--shadow-tactile-surface)]", has ? "bg-brand text-white hover:bg-brand/90" : "bg-bg hover:bg-bg/80", p.gone && "hidden")}
                      >
                        <Swap id={has ? "yes" : "no"}>{has ? <CheckIcon weight="bold" className="size-4" /> : <PlusIcon weight="bold" className="size-4" />}</Swap>
                      </Btn>
                    </div>
                    <div className="flex justify-between gap-3 px-1.5 pt-2.5">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{p.name}</span>
                        <span className="block truncate text-[13px] text-muted-foreground">{p.by}</span>
                      </span>
                      <span className={cn("tabular-nums", p.gone && "text-muted-foreground")}>{p.gone ? "Sold out" : `$${p.price}`}</span>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {shown.length ? null : <li className="col-span-full py-24 text-center text-muted-foreground">Nothing at that price. Move the slider a little.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
