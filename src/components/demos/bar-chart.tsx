"use client";

import { BarChart } from "@/components/ui/bar-chart";
import { Panel, PanelHead } from "@/components/ui/kit";

const LOAVES = [
  { label: "Mon", value: 84 },
  { label: "Tue", value: 96 },
  { label: "Wed", value: 71 },
  { label: "Thu", value: 112 },
  { label: "Fri", value: 148 },
  { label: "Sat", value: 186 },
  { label: "Sun", value: 60 },
];

export default function Demo() {
  return (
    <Panel className="max-w-96">
      <PanelHead title="Loaves sold" note="Saturday was the best day" className="mb-6" />
      <BarChart title="Loaves sold" data={LOAVES} highlight="Sat" />
    </Panel>
  );
}
