"use client";

import * as React from "react";

import { Panel, PanelHead } from "@/components/ui/kit";
import { WindowRange } from "@/components/ui/window-range";

const TAKEN = [
  { from: 540, to: 600, label: "Stand-up" },
  { from: 840, to: 930, label: "Review" },
];

export default function Demo() {
  const [slot, setSlot] = React.useState<[number, number]>([660, 780]);
  const say = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  return (
    <Panel className="max-w-104">
      <PanelHead title="Time to think" note={`Thursday, ${say(slot[0])} to ${say(slot[1])}`} className="mb-4" />
      <WindowRange value={slot} onValueChange={setSlot} busy={TAKEN} />
    </Panel>
  );
}
