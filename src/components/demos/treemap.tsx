"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { Treemap } from "@/components/ui/treemap";

const SHELVES = [
  { label: "Novels", value: 4200, change: 8 },
  { label: "Cooking", value: 2600, change: 21 },
  { label: "Children", value: 2300, change: 12 },
  { label: "Travel", value: 1500, change: -14 },
  { label: "History", value: 1300, change: 0 },
  { label: "Poetry", value: 700, change: 30 },
  { label: "Maps", value: 520, change: -22 },
  { label: "Art", value: 480, change: 4 },
  { label: "Music", value: 260, change: -6 },
];

export default function Demo() {
  return (
    <Panel className="max-w-110">
      <PanelHead title="Books sold this month" note="Compared with last month" className="mb-4" />
      <Treemap title="Books sold" items={SHELVES} format={(v) => v.toLocaleString("en-US")} />
    </Panel>
  );
}
