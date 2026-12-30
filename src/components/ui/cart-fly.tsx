"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { BagSimpleIcon, PlusIcon } from "@phosphor-icons/react";

import { pop } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CartFlyItem {
  id: string;
  name: string;
  price: string;
  image: string;
}

export interface CartFlyProps {
  items: CartFlyItem[];
  /** Called when the thing lands in the bag. */
  onAdd?: (id: string) => void;
  className?: string;
}

interface Trip {
  id: number;
  item: CartFlyItem;
  from: DOMRect;
  to: DOMRect;
  base: DOMRect;
}

/** The picture you press leaves its place, flies in a bow and drops into the bag. */
export function CartFly({ items, onAdd, className }: CartFlyProps) {
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const bag = React.useRef<HTMLSpanElement>(null);
  const next = React.useRef(0);
  const [trips, setTrips] = React.useState<Trip[]>([]);
  const [count, setCount] = React.useState(0);
  const land = (item: CartFlyItem) => {
    setCount((n) => n + 1);
    onAdd?.(item.id);
  };
  const send = (item: CartFlyItem, picture: Element | null | undefined) => {
    const [base, to, from] = [root.current, bag.current, picture].map((el) => el?.getBoundingClientRect());
    if (reduced || !base || !to || !from) return land(item);
    setTrips((all) => [...all, { id: next.current++, item, from, to, base }]);
  };
  return (
    <div ref={root} data-slot="cart-fly" className={cn("relative w-full max-w-md rounded-3xl bg-bg p-3 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <header className="flex items-center justify-between py-1 pr-1 pl-3">
        <h3 className="m-0 text-[15px] font-semibold tracking-[-0.01em]">Small prints</h3>
        <motion.span ref={bag} key={count} initial={count && !reduced ? { scale: 1.22, rotate: -7 } : false} animate={{ scale: 1, rotate: 0 }} transition={pop} role="status" className="relative grid size-10 place-items-center rounded-2xl bg-accent">
          <BagSimpleIcon weight={count ? "fill" : "regular"} aria-hidden="true" className="size-5" />
          <span className="sr-only">{count} in the bag</span>
          {count ? <span aria-hidden="true" className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[oklch(from_var(--brand)_0.54_c_h)] px-1 text-[11px] font-semibold text-white tabular-nums">{count}</span> : null}
        </motion.span>
      </header>
      <ul className="m-0 mt-2 grid list-none grid-cols-3 gap-2 p-0">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-label={`Put ${item.name} in the bag, ${item.price}`}
              onClick={(e) => send(item, e.currentTarget.querySelector("img"))}
              className="group block w-full cursor-pointer rounded-[18px] border-0 bg-transparent p-0 pb-2 text-left text-fg outline-none transition-[scale] duration-150 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.96]"
            >
              <span className="relative block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" draggable={false} className="aspect-[4/5] w-full rounded-[18px] object-cover" />
                <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)] transition-transform duration-200 group-hover:scale-108">
                  <PlusIcon weight="bold" aria-hidden="true" className="size-3.5" />
                </span>
              </span>
              <span className="mt-2 block truncate px-1.5 font-medium">{item.name}</span>
              <span className="block px-1.5 text-[13px] text-muted-foreground tabular-nums">{item.price}</span>
            </button>
          </li>
        ))}
      </ul>
      {trips.map(({ id, item, from, to, base }) => {
        const [x0, y0] = [from.left - base.left, from.top - base.top];
        const [x1, y1] = [to.left - base.left + to.width / 2 - from.width / 2, to.top - base.top + to.height / 2 - from.height / 2];
        return (
          <motion.div
            key={id}
            aria-hidden="true"
            initial={{ x: x0 }}
            animate={{ x: x1 }}
            transition={{ duration: 0.62, ease: [0.4, 0, 0.6, 1] }}
            onAnimationComplete={() => {
              setTrips((all) => all.filter((t) => t.id !== id));
              land(item);
            }}
            className="pointer-events-none absolute top-0 left-0 z-10"
            style={{ width: from.width, height: from.height }}
          >
            <motion.div initial={{ y: y0 }} animate={{ y: [y0, Math.min(y0, y1) - 46, y1] }} transition={{ duration: 0.62, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"] }} className="size-full">
              <motion.div
                initial={{ scale: 1, rotate: 0, opacity: 1 }}
                animate={{ scale: [1, 0.72, 0.14], rotate: [0, -8, 14], opacity: [1, 1, 0.5] }}
                transition={{ duration: 0.62, ease: "easeInOut" }}
                className="size-full rounded-[18px] bg-cover bg-center shadow-[var(--shadow-tactile-raised)]"
                style={{ backgroundImage: `url(${item.image})` }}
              />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
