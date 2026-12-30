"use client";

import * as React from "react";
import { motion } from "motion/react";

import { LOAD } from "@/components/demos";
import { Thumbnail } from "@/components/docs/component-grid";
import { cn } from "@/lib/utils";

/**
 * One real piece on a tray, and you can use it. When `slug` changes the old piece stays until the new one is ready,
 * so the tray is never empty.
 */
export function LiveStage({
  slug,
  way = 1,
  wait = 0,
  inset,
  className,
}: {
  slug: string;
  /** Where the new piece comes from: 1 from below, -1 from above. */
  way?: number;
  /** Milliseconds to wait first, for when the slug changes with every move of the mouse. */
  wait?: number;
  /** Tray to keep free around a block or a screen, in pixels. */
  inset?: number;
  /** Height and corners. */
  className?: string;
}) {
  const [shown, setShown] = React.useState<{ slug: string; way: number; Piece?: React.ComponentType }>({ slug, way });

  React.useEffect(() => {
    if (slug === shown.slug) return;
    let wanted = true;
    const fetchIt = () =>
      void LOAD[slug]!().then(
        (file) => wanted && setShown({ slug, way, Piece: file.default }),
        () => {},
      );
    const timer = wait ? setTimeout(fetchIt, wait) : fetchIt();
    return () => {
      wanted = false;
      clearTimeout(timer ?? undefined);
    };
  }, [slug, way, wait, shown.slug]);

  return (
    <div className={cn("overflow-hidden rounded-[20px] bg-tray", className)}>
      {/* The first piece is simply there. */}
      <motion.div
        key={shown.slug}
        initial={shown.Piece ? { y: 14 * shown.way, scale: 0.985 } : false}
        animate={{ y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0 }}
        className="h-full"
      >
        <Thumbnail slug={shown.slug} live inset={inset} className="h-full rounded-[20px] max-sm:h-full">
          {shown.Piece ? <shown.Piece /> : null}
        </Thumbnail>
      </motion.div>
    </div>
  );
}
