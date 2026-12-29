"use client";

import * as React from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRightIcon, CaretDownIcon } from "@phosphor-icons/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SourceCard {
  title: string;
  site: string;
  /** One or two lines from the page. */
  text: string;
  href?: string;
  /** Picture for the top of the card. */
  image?: string;
}

export interface SourceCardsProps {
  /** Most useful first. The first three show in the closed stack. */
  sources: SourceCard[];
  /** Starts with the cards dealt out. */
  defaultOpen?: boolean;
  className?: string;
}

const LEAN = [-7, 3, 11];

/** A small stack of sources beside an answer. Press it and the cards deal themselves out. */
export function SourceCards({ sources, defaultOpen = false, className }: SourceCardsProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  const move = (i: number) =>
    reduced ? still : ({ type: "spring", duration: 0.5, bounce: 0.16, delay: open ? i * 0.035 : 0 } as const);

  return (
    <LayoutGroup id={id}>
      <div data-slot="source-cards" className={cn("w-full max-w-lg text-left text-sm text-fg", className)}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="group/stack flex h-14 cursor-pointer items-center gap-4 rounded-2xl border-0 bg-transparent p-0 pr-3 text-left outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <span aria-hidden="true" className="relative ml-2 block h-12 w-15">
            {open
              ? null
              : sources.slice(0, 3).map((s, i) => (
                  <motion.span
                    key={s.title}
                    layoutId={`${id}-${i}`}
                    transition={move(i)}
                    style={{ rotate: LEAN[i], left: i * 11, zIndex: 3 - i, borderRadius: 8 }}
                    className="absolute top-0.5 h-11 w-8.5 overflow-hidden bg-bg shadow-[var(--shadow-tactile-raised)]"
                  >
                    <Cover source={s} className="h-6" />
                  </motion.span>
                ))}
          </span>
          <motion.span layout={reduced ? false : "position"} transition={move(0)} className="flex items-center gap-1.5 font-medium">
            {sources.length} sources
            <CaretDownIcon
              weight="bold"
              aria-hidden="true"
              className={cn(
                "size-3.5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                open && "rotate-180",
              )}
            />
          </motion.span>
        </button>

        {open ? (
          <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3">
            {sources.map((s, i) => (
              <motion.li
                key={s.title}
                layoutId={i < 3 ? `${id}-${i}` : undefined}
                initial={i < 3 ? false : { opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={move(i)}
                style={{ rotate: 0, borderRadius: 16 }}
                className="group/card relative min-w-0 overflow-hidden bg-bg shadow-[var(--shadow-tactile-surface)] has-[a:focus-visible]:shadow-[var(--focus-ring)]"
              >
                <Cover source={s} className="h-16" />
                <div className="p-3">
                  <a
                    href={s.href ?? "#"}
                    onClick={(e) => s.href || e.preventDefault()}
                    className="block truncate font-medium text-fg no-underline outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {s.title}
                  </a>
                  <p className="m-0 mt-1 line-clamp-2 text-[13px] leading-snug text-body">{s.text}</p>
                  <p className="m-0 mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="truncate">{s.site}</span>
                    <ArrowUpRightIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-3 shrink-0 opacity-0 transition-opacity group-hover/card:opacity-100"
                    />
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        ) : null}
      </div>
    </LayoutGroup>
  );
}

function Cover({ source, className }: { source: SourceCard; className?: string }) {
  return source.image ? (
    // eslint-disable-next-line @next/next/no-img-element -- plain img, so this works in any React app
    <img src={source.image} alt="" draggable={false} className={cn("block w-full object-cover", className)} />
  ) : (
    <span className={cn("grid w-full place-items-center bg-accent text-[13px] font-semibold text-muted-foreground", className)}>
      {source.site[0]?.toUpperCase()}
    </span>
  );
}
