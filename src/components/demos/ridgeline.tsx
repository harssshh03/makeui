"use client";

import { Panel, PanelHead } from "@/components/ui/kit";
import { Ridgeline } from "@/components/ui/ridgeline";

const hill = (at: number, wide: number, tall: number, second = 0) =>
  Array.from({ length: 49 }, (_, i) => tall * Math.exp(-(((i - at) / wide) ** 2)) + second * Math.exp(-(((i - 36) / 5) ** 2)));
const DAYS = [
  { label: "Monday", values: hill(17, 4, 90, 50) },
  { label: "Tuesday", values: hill(17, 4, 84, 46) },
  { label: "Wednesday", values: hill(17, 5, 76, 60) },
  { label: "Thursday", values: hill(18, 5, 80, 66) },
  { label: "Friday", values: hill(18, 6, 62, 96) },
  { label: "Saturday", values: hill(25, 7, 88, 30) },
  { label: "Sunday", values: hill(27, 8, 54) },
];

export default function Demo() {
  return (
    <Panel className="max-w-110">
      <PanelHead title="When people take the tram" note="Fridays go on late" className="mb-1" />
      <Ridgeline title="Riders by hour" rows={DAYS} marks={["0:00", "6:00", "12:00", "18:00", "24:00"]} />
    </Panel>
  );
}
