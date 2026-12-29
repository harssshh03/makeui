"use client";

import { HoverCard } from "@/components/ui/hover-card";
import { Face } from "@/components/ui/kit";

export default function Demo() {
  return (
    <p className="m-0 max-w-72 text-center text-lg leading-relaxed text-fg">
      The drawings are by{" "}
      <HoverCard
        content={
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Face name="Mina Okafor" className="size-11 text-sm" />
              <span className="flex flex-col">
                <span className="font-semibold">Mina Okafor</span>
                <span className="text-[13px] text-muted-foreground">Draws birds in Porto</span>
              </span>
            </div>
            <p className="m-0 text-body">Works in ink, scans at night, and answers letters on Mondays.</p>
            <span className="text-[13px] text-muted-foreground tabular-nums">214 drawings, 1,980 followers</span>
          </div>
        }
      >
        <a href="#mina" onClick={(e) => e.preventDefault()} className="rounded-md font-medium text-brand-text no-underline outline-none focus-visible:shadow-[var(--focus-ring)]">
          Mina Okafor
        </a>
      </HoverCard>
      , who lives by the sea.
    </p>
  );
}
