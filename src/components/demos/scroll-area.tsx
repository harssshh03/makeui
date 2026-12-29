"use client";

import { Panel } from "@/components/ui/kit";
import { ScrollArea } from "@/components/ui/scroll-area";

const STOPS = ["Aldergate", "Birch Hill", "Canal Street", "Dock Road", "East Pier", "Fern Bridge", "Glasshouse", "Harbor Square", "Iron Yard", "Juniper Park", "King’s Mill", "Lantern Row", "Market Hall", "North Gate"];

export default function Demo() {
  return (
    <Panel className="max-w-72 p-2">
      <h3 className="m-0 px-3 pt-3 pb-1 text-[15px] font-semibold">Line four</h3>
      <ScrollArea className="h-60">
        <ol className="m-0 list-none p-0">
          {STOPS.map((stop, i) => (
            <li key={stop} className="flex h-11 items-center justify-between rounded-xl px-3 hover:bg-accent">
              {stop}
              <span className="text-muted-foreground tabular-nums">{6 + Math.floor((i * 4) / 60)}:{String((i * 4) % 60).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </Panel>
  );
}
