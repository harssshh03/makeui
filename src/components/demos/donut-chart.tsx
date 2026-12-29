"use client";

import { DonutChart } from "@/components/ui/donut-chart";
import { Panel } from "@/components/ui/kit";

const PARTS = [
  { label: "Rent", value: 940 },
  { label: "Food", value: 520 },
  { label: "Trains", value: 210 },
  { label: "All the rest", value: 330 },
];

export default function Demo() {
  return (
    <Panel className="max-w-104">
      <DonutChart title="spent in May" parts={PARTS} format={(v) => `$${v.toLocaleString("en-US")}`} />
    </Panel>
  );
}
