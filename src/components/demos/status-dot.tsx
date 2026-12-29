"use client";

import { Panel } from "@/components/ui/kit";
import { StatusDot } from "@/components/ui/status-dot";

const THINGS = [
  { name: "Website", state: "fine", note: "All good" },
  { name: "Payments", state: "slow", note: "Taking 4 s" },
  { name: "Search", state: "down", note: "Since 14:20" },
  { name: "Printer room", state: "asleep", note: "Back at eight" },
] as const;

export default function Demo() {
  return (
    <Panel className="flex max-w-72 flex-col gap-1 p-3">
      {THINGS.map((thing) => (
        <div key={thing.name} className="flex h-11 items-center justify-between px-2.5">
          <StatusDot state={thing.state}>
            <span className="font-medium">{thing.name}</span>
          </StatusDot>
          <span className="text-[13px] text-muted-foreground">{thing.note}</span>
        </div>
      ))}
    </Panel>
  );
}
