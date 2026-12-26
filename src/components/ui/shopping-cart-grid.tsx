"use client";
/* eslint-disable @next/next/no-img-element */
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CartProduct { id: string; name: string; note: string; price: number; image: string }

const DEFAULT_PRODUCTS: CartProduct[] = [
  { id: "lamb", name: "Farm print", note: "Matte 12×16", price: 38, image: "/images/cards/lamb.jpg" },
  { id: "samoyed", name: "Meadow print", note: "Framed canvas", price: 54, image: "/images/cards/samoyed.jpg" },
  { id: "cat", name: "Night cat", note: "Glossy poster", price: 29, image: "/images/cards/cat.jpg" },
  { id: "hamster", name: "Focus print", note: "Desk edition", price: 24, image: "/images/cards/hamster.jpg" },
];

type Flight = { key: number; id: string; image: string; x: number; y: number; dx: number; dy: number };

export function ShoppingCartGrid({ products = DEFAULT_PRODUCTS, title = "Studio prints", className }: { products?: CartProduct[]; title?: string; className?: string }) {
  const rm = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const bagRef = React.useRef<HTMLButtonElement>(null);
  const seq = React.useRef(0);
  const [bag, setBag] = React.useState<Record<string, number>>({});
  const [open, setOpen] = React.useState(false);
  const [flights, setFlights] = React.useState<Flight[]>([]);
  const count = Object.values(bag).reduce((a, b) => a + b, 0);
  const total = products.reduce((a, p) => a + (bag[p.id] ?? 0) * p.price, 0);
  const put = (id: string) => setBag((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 }));

  const add = (p: CartProduct, button: HTMLElement) => {
    const img = button.querySelector("img");
    if (rm || !img || !root.current || !bagRef.current) return put(p.id);
    const r = root.current.getBoundingClientRect(), a = img.getBoundingClientRect(), b = bagRef.current.getBoundingClientRect();
    setFlights((f) => [...f, { key: ++seq.current, id: p.id, image: p.image, x: a.left - r.left + a.width / 2 - 32, y: a.top - r.top + a.height / 2 - 32, dx: b.left - r.left + b.width / 2 - 32, dy: b.top - r.top + b.height / 2 - 32 }]);
  };

  return (
    <div ref={root} className={cn("relative w-full max-w-2xl rounded-2xl border border-line bg-bg p-5 text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      {flights.map((f) => (
        <motion.img key={f.key} src={f.image} alt="" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-40 size-16 rounded-xl object-cover shadow-xl will-change-transform"
          initial={{ x: f.x, y: f.y, scale: 1, opacity: 1 }}
          animate={{ x: f.dx, y: [f.y, Math.min(f.y, f.dy) - 60, f.dy], scale: [1, 0.8, 0.2], opacity: [1, 1, 0.3] }}
          transition={{ duration: 0.7, ease: "easeInOut", x: { duration: 0.7, ease: [0.4, 0, 0.6, 1] } }}
          onAnimationComplete={() => { setFlights((all) => all.filter((v) => v.key !== f.key)); put(f.id); }} />
      ))}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="relative">
          <motion.button ref={bagRef} type="button" aria-expanded={open} onClick={() => setOpen(!open)} whileTap={{ scale: 0.95 }} className="flex h-9 items-center gap-2 rounded-lg bg-surface px-3 text-xs font-medium">
            <ShoppingBag className="size-3.5" /> Bag
            <motion.span key={count} initial={{ scale: count && !rm ? 1.5 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 15 }} className="min-w-5 rounded-full bg-fg px-1.5 text-bg">{count}</motion.span>
          </motion.button>
          <AnimatePresence>
            {open && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.95 }} transition={{ type: "spring", stiffness: 420, damping: 30 }} style={{ originX: 1, originY: 0 }} className="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-line bg-bg p-3 text-xs shadow-[var(--shadow-tactile-raised)]">
                {count === 0 ? <p className="py-3 text-center text-muted">Your bag is empty.</p> : (
                  <>
                    {products.filter((p) => bag[p.id]).map((p) => <p key={p.id} className="flex justify-between py-1"><span>{p.name} × {bag[p.id]}</span><span className="font-mono">${p.price * bag[p.id]!}</span></p>)}
                    <p className="mt-1 flex justify-between border-t border-line pt-2 font-semibold"><span>Subtotal</span><span>${total}</span></p>
                    <button type="button" onClick={() => setBag({})} className="mt-2 h-8 w-full rounded-lg bg-surface">Clear bag</button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {products.map((p) => (
          <div key={p.id} className="group flex flex-col gap-2 text-xs">
            <div className="aspect-square overflow-hidden rounded-xl bg-surface"><img src={p.image} alt={p.name} className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" /></div>
            <p className="flex justify-between gap-1 font-medium"><span className="truncate">{p.name}</span><span className="text-muted">${p.price}</span></p>
            <p className="-mt-1.5 truncate text-muted">{p.note}</p>
            <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={(e) => add(p, e.currentTarget.parentElement!)} className={cn("flex h-9 items-center justify-center gap-1.5 rounded-lg font-medium transition-colors duration-300", bag[p.id] ? "bg-fg text-bg" : "bg-surface")}>
              {bag[p.id] ? <><Check className="size-3.5" /> Added ({bag[p.id]})</> : <><Plus className="size-3.5" /> Add</>}
            </motion.button>
          </div>
        ))}
      </div>
    </div>
  );
}
