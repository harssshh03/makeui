"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { SlopeChart } from "@/components/ui/slope-chart";

const LINES = [
  { label: "Walk", from: 18, to: 31 },
  { label: "Bike", from: 12, to: 27 },
  { label: "Train", from: 26, to: 24 },
  { label: "Car", from: 38, to: 14 },
  { label: "Bus", from: 6, to: 4 },
];

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <PanelHead title="How we get to work" note="Out of every hundred" className="mb-4" />
      <SlopeChart title="How we get to work" between={["2016", "2026"]} lines={LINES} />
    </Panel>
  );
}
