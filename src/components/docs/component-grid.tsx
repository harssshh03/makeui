"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { SaveButton } from "@/components/docs/save-button";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { getComponentMeta, type ComponentMeta } from "@/lib/components-catalog";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

/** Room each kind of piece is laid out in before it is scaled to the card. */
const ROOM = { component: 440, ai: 500, block: 1120, screen: 1280 };
/** A block that is too low for its card is laid out narrower, step by step, until it fills it. */
const NARROWER = [1, 0.86, 0.74, 0.62, 0.52];
/** On a phone blocks and screens are laid out for a phone too, so you can read them. */
const PHONE = 390;

/** The real piece, scaled to fit. It only runs while it is near the screen, and it is switched off unless you ask for a live one. */
export function Thumbnail({
  slug,
  live = false,
  inset,
  room: own,
  className,
  children,
}: {
  slug: string;
  live?: boolean;
  /** Pixels to lay the piece out in, for a card that is smaller than usual. */
  room?: number;
  /** Tray to keep free around a block or a screen, in pixels. Nought lets it touch the edges. */
  inset?: number;
  className?: string;
  /** The piece itself, when it is loaded already. */
  children?: React.ReactNode;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const piece = React.useRef<HTMLDivElement>(null);
  const seen = useInView(box, { margin: "400px 0px" });
  // A piece that is handed over ready is wanted now, without one empty frame.
  const near = seen || Boolean(children);
  const kind = getComponentMeta(slug)?.kind ?? "component";
  const page = kind === "block" || kind === "screen";
  const phone = usePhone();
  const [step, setStep] = React.useState(0);
  const flows = kind === "block" && !own && !phone && !live && inset === undefined;
  const room = own ?? (page && phone ? PHONE : Math.round(ROOM[kind] * (flows ? NARROWER[step]! : 1)));
  const [fit, setFit] = React.useState<number | null>(null);
  const [drop, setDrop] = React.useState(0);
  const [tall, setTall] = React.useState(800);

  // Small things stay life size. Big ones shrink until they fit, and very tall ones run off the bottom edge.
  React.useEffect(() => {
    if (!near || !box.current || !piece.current) return;
    const watch = new ResizeObserver(() => {
      const [outer, inner] = [box.current, piece.current];
      if (!outer || !inner) return;
      // The rest is measured once it is in. A screen has the same height from the start, so nothing would call us again.
      if (kind !== "screen" && inner.querySelector("[data-demo-wait]")) return;
      // The tray stays visible round the piece, or white pieces melt into the white page.
      const pad = !page ? 32 : inset ? inset * 2 : live ? 0 : phone ? 20 : inset === 0 ? 0 : 36;
      const wide = (outer.clientWidth - pad) / room;
      const high = (outer.clientHeight - pad) / inner.offsetHeight;
      if (flows && high > wide * 1.3 && step < NARROWER.length - 1) return setStep(step + 1);
      // One that is only a little too high shrinks until all of it is there. The others run off the bottom edge.
      const size = flows && high > wide * 0.76 ? Math.min(wide, high) : wide;
      // A live screen is as high as its place, so nothing of it is cut off.
      if (live && kind === "screen") setTall(Math.max(560, Math.round((outer.clientHeight - (inset ? pad : 0)) / wide)));
      // A block that is lower than its place sits in the middle of it.
      setDrop(page ? Math.max(pad / 2, (outer.clientHeight - inner.offsetHeight * size) / 2) : 0);
      setFit(page ? size : Math.max(Math.min(1, high, live || phone ? wide : wide * 1.15), Math.min(0.5, wide)));
    });
    watch.observe(box.current);
    watch.observe(piece.current);
    return () => watch.disconnect();
  }, [near, kind, page, phone, room, live, inset, flows, step]);

  return (
    <div
      ref={box}
      aria-hidden={!live || undefined}
      inert={!live}
      className={cn("relative h-52 overflow-hidden rounded-2xl bg-tray", !live && (page ? "max-sm:h-96" : kind === "ai" && "max-sm:h-80"), !live && "pointer-events-none", className)}
    >
      {near ? (
        <div
          className={cn(
            "absolute inset-0 flex justify-center transition-[translate,opacity] duration-400 ease-[cubic-bezier(.3,1.35,.45,1)] group-hover/piece:-translate-y-1.5 motion-reduce:transition-none",
            page ? "items-start" : "items-center",
            // You asked for a live one, so it is there at once.
            live && "duration-0",
            fit === null && "opacity-0",
          )}
        >
          <div
            ref={piece}
            style={{ width: room, height: kind === "screen" ? tall : undefined, scale: fit ?? 0.5, translate: drop ? `0 ${drop}px` : undefined }}
            className={cn("flex shrink-0 justify-center", page ? "origin-top" : "origin-center", (inset || (!live && inset === undefined)) && kind === "screen" && "overflow-hidden rounded-4xl bg-ground")}
          >
            {children ?? <ComponentPreview slug={slug} />}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** One piece of the library: live picture, name, and a heart to keep it. */
export function LibraryCard({ item, big = false }: { item: ComponentMeta; big?: boolean }) {
  return (
    // The link covers the card from inside the title, so live demos are never nested in it.
    <li className="group group/piece relative min-w-0 rounded-2xl has-[a:focus-visible]:shadow-[var(--focus-ring)]">
      <div className="relative">
        <Thumbnail slug={item.slug} className={cn("transition-[background-color] duration-200 group-hover:bg-[color-mix(in_oklab,var(--tray),var(--fg)_2.5%)]", big && "sm:h-60 lg:h-72 xl:h-80")} />
        {/* The piece gives way a little, and the button to open it comes up. */}
        <span
          aria-hidden="true"
          className="tactile pointer-events-none absolute right-3 bottom-3 grid size-10 translate-y-3 scale-75 place-items-center rounded-full bg-key text-key-fg opacity-0 transition-[translate,scale,opacity] duration-300 ease-[cubic-bezier(.3,1.35,.45,1)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-has-[a:focus-visible]:translate-y-0 group-has-[a:focus-visible]:scale-100 group-has-[a:focus-visible]:opacity-100 motion-reduce:transition-none"
        >
          <ArrowRoll />
        </span>
      </div>
      <div className="mt-3 flex items-start gap-2 pl-1">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-[15px] font-medium text-fg">
            <Link
              href={`/components/${item.slug}`}
              className="no-underline outline-none after:absolute after:inset-0 after:content-[''] focus-visible:shadow-none"
            >
              {item.name}
            </Link>
            {item.isNew ? <span className="text-xs font-medium text-muted">New</span> : null}
          </h2>
          <p className="mt-0.5 text-sm text-body">{item.summary}</p>
        </div>
        <SaveButton slug={item.slug} name={item.name} className="z-10 -mt-1.5 text-muted" />
      </div>
    </li>
  );
}

export const cardGrid =
  "m-0 grid list-none gap-x-5 gap-y-9 p-0 sm:grid-cols-2 xl:grid-cols-3";

export function ComponentGrid({ items }: { items: ComponentMeta[] }) {
  // Whole parts of a page need more room than a button does.
  const big = items.every((item) => item.kind === "block" || item.kind === "screen");
  return (
    <ul className={cn(cardGrid, big && "xl:grid-cols-2")}>
      {items.map((item) => (
        <LibraryCard key={item.slug} item={item} big={big} />
      ))}
    </ul>
  );
}
