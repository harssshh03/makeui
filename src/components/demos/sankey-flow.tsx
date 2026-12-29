"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { SankeyFlow } from "@/components/ui/sankey-flow";

const COLUMNS = [
  [
    { id: "sun", label: "Sun" },
    { id: "wind", label: "Wind" },
    { id: "grid", label: "From the grid" },
  ],
  [
    { id: "house", label: "House" },
    { id: "store", label: "Battery" },
  ],
  [
    { id: "heat", label: "Heating" },
    { id: "car", label: "Car" },
    { id: "light", label: "Light" },
    { id: "sold", label: "Sold back" },
  ],
];
const LINKS = [
  { from: "sun", to: "house", value: 14 },
  { from: "sun", to: "store", value: 12 },
  { from: "wind", to: "house", value: 8 },
  { from: "wind", to: "store", value: 6 },
  { from: "grid", to: "house", value: 9 },
  { from: "house", to: "heat", value: 19 },
  { from: "house", to: "light", value: 7 },
  { from: "house", to: "car", value: 5 },
  { from: "store", to: "car", value: 10 },
  { from: "store", to: "sold", value: 8 },
];

export default function Demo() {
  return (
    <Panel className="max-w-lg">
      <PanelHead title="Where the power goes" note="Kilowatt hours, yesterday" className="mb-5" />
      <SankeyFlow title="Power" columns={COLUMNS} links={LINKS} format={(v) => `${v} kWh`} />
    </Panel>
  );
}
