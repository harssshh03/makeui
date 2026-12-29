"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import { ShelfIcon } from "@/components/brand/shelf-icons";
import { itemsOf, LIBRARY } from "@/lib/components-catalog";

/** The four shelves. One soft tile follows your pointer from shelf to shelf. */
export function Shelves() {
  const reduced = useReducedMotion();
  const id = React.useId();
  const [at, setAt] = React.useState<number | null>(null);
  return (
    <ul className="m-0 -mx-4 grid list-none grid-cols-2 p-0 lg:grid-cols-4" onPointerLeave={() => setAt(null)}>
      {LIBRARY.map((shelf, i) => (
        <li key={shelf.kind}>
          <Link
            href={shelf.href}
            onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            className="group/shelf relative isolate block h-full rounded-3xl p-4 no-underline outline-none transition-[scale] duration-150 focus-visible:shadow-none active:scale-[0.98] motion-reduce:transition-none"
          >
            {at === i ? (
              <motion.span
                layoutId={`${id}-tile`}
                aria-hidden="true"
                transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.16 }}
                className="absolute inset-0 -z-10 rounded-3xl bg-tray"
              />
            ) : null}
            <span className="flex items-center gap-2.5 text-base font-medium tracking-[-0.01em] text-fg">
              <ShelfIcon kind={shelf.kind} className="text-brand" />
              {shelf.label}
              <span className="text-sm font-normal text-muted tabular-nums">{itemsOf(shelf.kind).length}</span>
            </span>
            <span className="mt-1.5 block text-sm leading-relaxed text-body max-sm:hidden">{shelf.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
