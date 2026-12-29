"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";

import { CopyButton } from "@/components/site/copy-button";
import { ComponentPreview } from "@/components/docs/component-preview";
import { usePackageManager } from "@/components/docs/install-command";
import { getComponentMeta } from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

/** What a tile stands on. The coloured ones stay light in dark mode, night stays dark in light mode. */
const GROUND = {
  plain: "bg-tray",
  peach: "light bg-linear-to-br from-[#ffe9df] to-[#ffc3a6]",
  sky: "light bg-linear-to-br from-[#e6f3ff] to-[#b4d9ff]",
  lilac: "light bg-linear-to-br from-[#ecebff] to-[#c6c7ff]",
  mint: "light bg-linear-to-br from-[#e0f7ec] to-[#a9e3c9]",
  sand: "light bg-linear-to-br from-[#fff4d9] to-[#ffdf93]",
  night: "dark bg-linear-to-br from-[#23232d] to-[#101014]",
} as const;

export interface Tile {
  slug: string;
  ground?: keyof typeof GROUND;
  /** The width the piece is drawn at. It shrinks until it fits the tile. */
  room?: number;
  /** On the first screen: it is already in the page when that arrives. The number is how high the piece is, so it fits before any code runs. */
  first?: number;
  className?: string;
}

/** One running piece with its name under it. You can use it right here, open it, or copy its command. */
export function LiveTile({ slug, ground = "plain", room: wanted = 340, first, className }: Tile) {
  const box = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const piece = React.useRef<HTMLDivElement>(null);
  const near = useInView(box, { margin: "300px 0px", initial: !!first });
  const [fit, setFit] = React.useState<number>();
  // A tile is as wide as the phone, so a wide piece would only get small in it.
  const phone = usePhone();
  const room = phone ? Math.min(wanted, 340) : wanted;
  const [manager] = usePackageManager();
  const name = getComponentMeta(slug)?.name ?? slug;
  // The same sum as below, in CSS: tan(atan2(a, b)) is a / b for two lengths.
  const guess = `min(1, tan(atan2(100cqw - 32px, ${room}px)), tan(atan2(100cqh - 16px, ${first ?? 1}px)))`;
  React.useEffect(() => {
    if (!near || !stage.current || !piece.current) return;
    const watch = new ResizeObserver(() => {
      const [outer, inner] = [stage.current, piece.current];
      if (!outer || !inner) return;
      setFit(Math.min(1, (outer.clientWidth - 32) / room, (outer.clientHeight - 16) / Math.max(1, inner.offsetHeight)));
    });
    watch.observe(stage.current);
    watch.observe(piece.current);
    return () => watch.disconnect();
  }, [near, room]);
  return (
    <div ref={box} className={cn("group/tile relative isolate flex h-full flex-col overflow-hidden rounded-3xl text-fg", GROUND[ground], className)}>
      <div ref={stage} className="mt-4 flex min-h-0 flex-1 items-center justify-center [container-type:size]">
        {near ? (
          <div ref={piece} style={{ width: room, scale: fit ?? guess }} className="flex shrink-0 justify-center">
            <ComponentPreview slug={slug} />
          </div>
        ) : null}
      </div>
      <div className="flex h-13 shrink-0 items-center gap-1 pr-2 pl-5">
        <Link
          href={`/components/${slug}`}
          className="truncate text-[13px] font-medium text-body no-underline outline-none transition-[color,translate] duration-300 ease-[cubic-bezier(.3,1.3,.5,1)] group-hover/tile:text-fg hover:translate-x-0.5 focus-visible:text-fg"
        >
          {name}
        </Link>
        <CopyButton
          text={`${manager.prefix} ${REGISTRY_BASE_URL}/${slug}.json`}
          label={`Copy the install command for ${name}`}
          className="ml-auto size-9 rounded-full transition-[opacity,scale,background-color,color] duration-200 focus-visible:scale-100 focus-visible:opacity-100 lg:scale-75 lg:opacity-0 lg:group-hover/tile:scale-100 lg:group-hover/tile:opacity-100"
        />
      </div>
    </div>
  );
}
