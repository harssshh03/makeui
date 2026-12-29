import * as React from "react";
import Link from "next/link";

import { ArrowRoll } from "@/components/landing/arrow-roll";
import { LiveTile, type Tile } from "@/components/landing/live-tile";
import { Button } from "@/components/ui/button";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/** The columns of the wall. They are equally high: `span` is a height in steps of 8 pixels, and every column adds up to 162. */
const COLUMNS: (Tile & { span: string; phone?: boolean })[][] = [
  [
    { slug: "voice-orb", ground: "night", room: 300, span: "row-span-46", phone: true },
    { slug: "race-bar-chart", span: "row-span-44" },
    { slug: "tool-call", ground: "night", room: 360, span: "row-span-40" },
    { slug: "activity-heatmap", span: "row-span-32" },
  ],
  [
    { slug: "metric-card", room: 400, span: "row-span-32", phone: true },
    { slug: "wallet-stack", ground: "sky", span: "row-span-50", phone: true },
    { slug: "liquid-tab-bar", ground: "night", span: "row-span-26" },
    { slug: "agent-plan", room: 360, span: "row-span-54", phone: true },
  ],
  [
    { slug: "calendar", ground: "peach", room: 300, span: "row-span-56", phone: true },
    { slug: "time-dial", room: 320, span: "row-span-50" },
    { slug: "color-picker", ground: "lilac", room: 300, span: "row-span-56" },
  ],
  [
    { slug: "activity-rings", room: 370, span: "row-span-42" },
    { slug: "slide-to-confirm", ground: "mint", span: "row-span-28", phone: true },
    { slug: "toast-stack", ground: "sand", span: "row-span-44" },
    { slug: "orbit-logos", room: 320, span: "row-span-48" },
  ],
];
/** Narrower screens leave out whole columns. A phone shows a few tiles below each other. */
const PLACE = ["sm:col-start-1", "sm:col-start-2", "sm:max-lg:hidden lg:col-start-3", "sm:max-xl:hidden xl:col-start-4"];

/** The library itself is the picture: every tile runs, right on the first screen. */
export function Wall() {
  return (
    <div className="relative">
      <ul className="m-0 grid list-none auto-rows-[8px] grid-flow-dense gap-x-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {COLUMNS.map((tiles, c) =>
          tiles.map(({ span, phone, ...tile }, i) => (
            <li key={tile.slug} style={{ "--i": 2 + c + i * 2 } as React.CSSProperties} className={cn("rise min-w-0 pb-4", span, PLACE[c], !phone && "max-sm:hidden")}>
              <LiveTile {...tile} first={!i} />
            </li>
          )),
        )}
      </ul>
      {/* The wall goes on in the library. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-64 items-end justify-center bg-linear-to-t from-ground via-ground/85 to-transparent pb-4">
        <Button className="group pointer-events-auto h-11 gap-2 rounded-full px-5" render={<Link href="/components" className="no-underline" />}>
          See all {COMPONENTS_CATALOG.length} pieces
          <ArrowRoll />
        </Button>
      </div>
    </div>
  );
}
