"use client";

import * as React from "react";

import { DateRangePicker, type DateRange } from "@/components/ui/date-range-picker";
import { Panel } from "@/components/ui/kit";

const day = (m: number, d: number) => new Date(2026, m - 1, d);
const PRESETS = [
  { label: "Last 7 days", from: day(10, 14), to: day(10, 20) },
  { label: "Last 14 days", from: day(10, 7), to: day(10, 20) },
  { label: "This month", from: day(10, 1), to: day(10, 20) },
  { label: "Last month", from: day(9, 1), to: day(9, 30) },
  { label: "This summer", from: day(6, 21), to: day(9, 22) },
];

export default function Demo() {
  const [range, setRange] = React.useState<DateRange>({ from: day(10, 7), to: day(10, 20) });
  return (
    <Panel className="max-w-lg">
      <DateRangePicker value={range} onValueChange={setRange} presets={PRESETS} max={day(10, 20)} />
    </Panel>
  );
}
