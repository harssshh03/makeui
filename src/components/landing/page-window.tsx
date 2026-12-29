"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRightIcon, LeafIcon } from "@phosphor-icons/react";
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { useWidth } from "@/components/ui/chart-kit";
import { Header } from "@/components/ui/header";
import { HeroSection } from "@/components/ui/hero-section";
import { getComponentMeta } from "@/lib/components-catalog";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

const Opening = () => (
  <>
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
    <HeroSection title="Notes that survive the weather" text="A notebook for people who work outside. It needs no signal, and it does not mind the rain." action={{ label: "Start a notebook", href: "#start" }} aside="Free for 30 days" image={{ src: "/images/hills.svg", alt: "" }} />
  </>
);

const PARTS: { slug: string; Piece?: () => React.ReactNode }[] = [
  { slug: "hero-section", Piece: Opening },
  { slug: "how-it-works" },
  { slug: "features" },
  { slug: "pricing" },
  { slug: "faqs" },
  { slug: "footer" },
];
/** The width the page is laid out at, and on a phone. */
const [ROOM, PHONE] = [1120, 390];
/** Milliseconds on each block before it moves on by itself. */
const STAY = 3600;

/** One page made of six blocks. The list is its table of contents: reach for a name and the page goes there. */
export function PageWindow({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [frame, width] = useWidth<HTMLDivElement>(800);
  const near = useInView(frame, { once: true, margin: "700px 0px" });
  const here = useInView(frame, { amount: 0.4 });
  const strip = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(0);
  const [mine, setMine] = React.useState(false);
  const y = useMotionValue(0);
  const phone = usePhone();
  const room = phone ? PHONE : ROOM;
  const fit = width / room;
  const height = Math.round(Math.min(600, width * (phone ? 1.4 : 0.72)));

  React.useEffect(() => {
    const el = strip.current;
    const part = el?.children[on] as HTMLElement | undefined;
    if (!el || !part) return;
    const go = () => {
      const free = Math.max(0, height - part.offsetHeight * fit);
      // Low blocks stop in the middle of the window, high ones at the top.
      const to = Math.min(0, Math.max(height - el.offsetHeight * fit, -part.offsetTop * fit + free / 2));
      return animate(y, to, reduced ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 20 });
    };
    let run = go();
    // Blocks load late, and push the ones after them down.
    const watch = new ResizeObserver(() => {
      run.stop();
      run = go();
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      run.stop();
    };
  }, [fit, height, near, on, reduced, y]);

  const running = here && !mine && !reduced;
  React.useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setOn((v) => (v + 1) % PARTS.length), STAY);
    return () => clearTimeout(timer);
  }, [on, running]);

  return (
    <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        {children}
        <ul className="m-0 mt-8 -ml-3 flex list-none flex-col p-0 max-lg:hidden" onPointerLeave={() => setMine(false)}>
          {PARTS.map(({ slug }, i) => (
            <li key={slug} className="relative">
              {on === i ? (
                <motion.span layoutId="page-part" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 overflow-hidden rounded-xl bg-accent">
                  {running ? <span key={on} style={{ animationDuration: `${STAY}ms` }} className="absolute inset-0 origin-left animate-[fill-up_linear_both] bg-accent" /> : null}
                </motion.span>
              ) : null}
              <Link
                href={`/components/${slug}`}
                onPointerEnter={() => {
                  setMine(true);
                  setOn(i);
                }}
                onFocus={() => {
                  setMine(true);
                  setOn(i);
                }}
                className={cn("group/part relative flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium no-underline outline-none transition-colors focus-visible:shadow-none", on === i ? "text-fg" : "text-muted")}
              >
                {getComponentMeta(slug)?.name}
                <ArrowUpRightIcon weight="bold" aria-hidden="true" className="size-4 -translate-x-1 translate-y-1 opacity-0 transition-[translate,opacity] duration-200 group-hover/part:translate-0 group-hover/part:opacity-100 group-focus-visible/part:translate-0 group-focus-visible/part:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div ref={frame} style={{ height }} className="relative overflow-hidden rounded-3xl bg-ground shadow-[var(--shadow-tactile-raised)]">
        {near && width ? (
          <motion.div aria-hidden="true" inert style={{ y }}>
            <div ref={strip} style={{ width: room, scale: fit }} className="relative origin-top-left">
              {PARTS.map(({ slug, Piece }) => (
                <div key={slug}>{Piece ? <Piece /> : <ComponentPreview slug={slug} />}</div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
