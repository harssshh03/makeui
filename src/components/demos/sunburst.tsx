"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { Sunburst, type SunburstNode } from "@/components/ui/sunburst";

const MONEY: SunburstNode = {
  label: "This year",
  children: [
    { label: "Home", children: [{ label: "Rent", value: 1200, children: [{ label: "Flat", value: 1080 }, { label: "Cellar", value: 120 }] }, { label: "Power", value: 180 }, { label: "Repairs", value: 240 }] },
    { label: "Food", children: [{ label: "Market", value: 420 }, { label: "Eating out", value: 310 }] },
    { label: "Travel", children: [{ label: "Trains", value: 380 }, { label: "Beds", value: 260 }, { label: "Boats", value: 90 }] },
    { label: "The rest", value: 210 },
  ],
};

export default function Demo() {
  return (
    <Panel className="max-w-96">
      <PanelHead title="Where it went" note="Press a part to go in" className="mb-3" />
      <Sunburst root={MONEY} format={(v) => `$${v.toLocaleString("en-US")}`} />
    </Panel>
  );
}
