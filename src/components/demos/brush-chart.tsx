"use client";

import * as React from "react";

import { BrushChart } from "@/components/ui/brush-chart";
import { Panel, PanelHead } from "@/components/ui/kit";

const TIDE = Array.from({ length: 120 }, (_, i) => Math.round(240 + Math.sin(i / 7) * 90 + Math.sin(i / 2.3) * 28 + i * 1.6));

export default function Demo() {
  const [range, setRange] = React.useState<[number, number]>([64, 100]);
  return (
    <Panel className="max-w-110">
      <PanelHead title="Riders on the ferry" note="Drag the window below" className="mb-4" />
      <BrushChart
        title="Riders"
        values={TIDE}
        range={range}
        onRangeChange={setRange}
        name={(i) => new Date(2026, 5, 1 + i).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
      />
    </Panel>
  );
}
