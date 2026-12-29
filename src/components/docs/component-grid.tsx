"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { SaveButton } from "@/components/docs/save-button";
import { getComponentMeta, type ComponentMeta } from "@/lib/components-catalog";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

/** Room each kind of piece is laid out in before it is scaled to the card. */
const ROOM = { component: 440, ai: 500, block: 1120, screen: 1280 };
/** On a phone blocks and screens are laid out for a phone too, so you can read them. */
const PHONE = 390;

/** The real piece, scaled to fit. It only runs while it is near the screen, and it is switched off unless you ask for a live one. */
export function Thumbnail({ slug, live = false, className }: { slug: string; live?: boolean; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null);
  const piece = React.useRef<HTMLDivElement>(null);
  const near = useInView(box, { margin: "400px 0px" });
  const kind = getComponentMeta(slug)?.kind ?? "component";
  const page = kind === "block" || kind === "screen";
  const phone = usePhone();
  const room = page && phone ? PHONE : ROOM[kind];
  const [fit, setFit] = React.useState<number | null>(null);
  const [drop, setDrop] = React.useState(0);

  // Small things stay life size. Big ones shrink until they fit, and very tall ones run off the bottom edge.
  React.useEffect(() => {
    if (!near || !box.current || !piece.current) return;
    const watch = new ResizeObserver(() => {
      const [outer, inner] = [box.current, piece.current];
      if (!outer || !inner) return;
      // The rest is measured once it is in. A screen has the same height from the start, so nothing would call us again.
      if (kind !== "screen" && inner.querySelector("[data-demo-wait]")) return;
      // On a phone a tray stays visible round the piece, or white pieces melt into the white page.
      const pad = !page ? 32 : phone && !live ? 20 : 0;
      const wide = (outer.clientWidth - pad) / room;
      const tall = (outer.clientHeight - pad) / inner.offsetHeight;
      // A block that is lower than its place sits in the middle of it.
      setDrop(page && (live || phone) ? Math.max(pad / 2, (outer.clientHeight - inner.offsetHeight * wide) / 2) : 0);
      setFit(page ? wide : Math.max(Math.min(1, tall, live || phone ? wide : wide * 1.15), Math.min(0.5, wide)));
    });
    watch.observe(box.current);
    watch.observe(piece.current);
    return () => watch.disconnect();
  }, [near, kind, page, phone, room, live]);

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
            "absolute inset-0 flex justify-center transition-[scale,opacity] duration-500 ease-[cubic-bezier(.23,1,.32,1)] group-hover:scale-[1.03] motion-reduce:transform-none",
            page ? "items-start" : "items-center",
            fit === null && "opacity-0",
          )}
        >
          <div
            ref={piece}
            style={{ width: room, height: kind === "screen" ? 800 : undefined, scale: fit ?? 0.5, translate: drop ? `0 ${drop}px` : undefined }}
            className={cn("flex shrink-0 justify-center", page ? "origin-top" : "origin-center")}
          >
            <ComponentPreview slug={slug} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** One piece of the library: live picture, name, and a heart to keep it. */
export function LibraryCard({ item }: { item: ComponentMeta }) {
  return (
    // The link covers the card from inside the title, so live demos are never nested in it.
    <li className="group relative min-w-0 rounded-2xl has-[a:focus-visible]:shadow-[var(--focus-ring)]">
      <Thumbnail slug={item.slug} />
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
  return (
    <ul className={cardGrid}>
      {items.map((item) => (
        <LibraryCard key={item.slug} item={item} />
      ))}
    </ul>
  );
}
