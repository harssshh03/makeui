"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { CheckIcon, LeafIcon, PlusIcon } from "@phosphor-icons/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { useWidth } from "@/components/ui/chart-kit";
import { Header } from "@/components/ui/header";
import { HeroSection } from "@/components/ui/hero-section";
import { cn } from "@/lib/utils";

const Top = () => (
  <div className="p-3 pb-0">
    <Header
      logo={
        <span className="flex items-center gap-2 font-semibold tracking-[-0.02em]">
          <LeafIcon weight="fill" className="size-5 text-success" />
          Fieldnote
        </span>
      }
      links={[
        { label: "Stories", href: "#stories" },
        { label: "Price", href: "#price" },
      ]}
      action={{ label: "Try it", href: "#try" }}
    />
  </div>
);

const Opening = () => (
  <HeroSection
    title="Notes that survive the weather"
    text="A notebook for people who work outside. It needs no signal, and it does not mind the rain."
    action={{ label: "Start a notebook", href: "#start" }}
    aside="Free for 30 days"
    image={{ src: "/images/hills.svg", alt: "" }}
  />
);

const PARTS: { slug: string; name: string; Piece?: () => React.ReactNode; on: boolean }[] = [
  { slug: "header", name: "Header", Piece: Top, on: true },
  { slug: "hero-section", name: "Opening", Piece: Opening, on: true },
  { slug: "logo-cloud", name: "Logos", on: false },
  { slug: "features", name: "Features", on: true },
  { slug: "stats", name: "Numbers", on: false },
  { slug: "pricing", name: "Prices", on: true },
  { slug: "faqs", name: "Questions", on: false },
  { slug: "footer", name: "Footer", on: true },
];

/** Choose sections and a page grows out of them. It is made of the real blocks, only smaller. */
export function PageBuilder({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [frame, width] = useWidth<HTMLDivElement>(760);
  const near = useInView(frame, { once: true, margin: "600px 0px" });
  const blocks = React.useRef<(HTMLDivElement | null)[]>([]);
  const [on, setOn] = React.useState(() => PARTS.map((p) => p.on));
  const [y, setY] = React.useState(0);
  const room = width < 520 ? 640 : 1120;

  /** Brings one section to the middle of the window. */
  const show = (i: number, which = on) => {
    const view = frame.current?.offsetHeight ?? 0;
    const tall = blocks.current.map((el, k) => (which[k] ? (el?.offsetHeight ?? 0) : 0));
    const sum = (n: number) => tall.slice(0, n).reduce((a, b) => a + b, 0);
    setY(-Math.max(0, Math.min(sum(i) - (view - tall[i]!) / 2, sum(tall.length) - view)));
  };
  const toggle = (i: number) => {
    const next = on.map((v, k) => (k === i ? !v : v));
    setOn(next);
    show(i, next);
  };

  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="flex flex-col">
        {children}
        <div role="group" aria-label="Sections of the page" className="-mx-3 mt-6 flex flex-wrap gap-1 lg:mt-auto lg:flex-col lg:gap-0.5">
          {PARTS.map((part, i) => (
            <button
              key={part.slug}
              type="button"
              role="checkbox"
              aria-checked={on[i]}
              onClick={() => toggle(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && on[i] && show(i)}
              onFocus={() => on[i] && show(i)}
              className={cn(
                "flex h-11 cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 text-left text-[15px] font-medium outline-none transition-[background-color,color,scale] duration-150 hover:bg-tray focus-visible:shadow-[var(--focus-ring)] active:scale-[0.98]",
                on[i] ? "text-fg" : "text-muted",
              )}
            >
              <span className={cn("relative grid size-6 place-items-center rounded-full transition-colors duration-200", on[i] ? "bg-brand text-white" : "bg-accent")}>
                <PlusIcon weight="bold" className={cn("col-start-1 row-start-1 size-3 transition-[opacity,scale] duration-200", on[i] && "scale-50 opacity-0")} />
                <CheckIcon weight="bold" className={cn("col-start-1 row-start-1 size-3 transition-[opacity,scale] duration-200", !on[i] && "scale-50 opacity-0")} />
              </span>
              {part.name}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[30rem] overflow-hidden rounded-[2rem] bg-tray px-5 pt-5 sm:h-[44rem] sm:px-10 sm:pt-10">
        <div ref={frame} aria-hidden="true" inert className="h-full overflow-hidden rounded-t-[1.25rem] bg-bg shadow-[var(--shadow-tactile-raised)]">
          <motion.div initial={false} animate={{ y }} transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.7, bounce: 0.08 }}>
            {near
              ? PARTS.map(({ slug, Piece }, i) => (
                  <div key={slug} className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none", on[i] ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
                    <div className="min-h-0 overflow-hidden">
                      <div ref={(el) => void (blocks.current[i] = el)}>
                        <div style={{ width: room, zoom: width / room }}>{Piece ? <Piece /> : <ComponentPreview slug={slug} />}</div>
                      </div>
                    </div>
                  </div>
                ))
              : null}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
