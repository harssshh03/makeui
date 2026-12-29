"use client";

import * as React from "react";

import { Panel, PanelHead } from "@/components/ui/kit";
import { TimePicker } from "@/components/ui/time-picker";

export default function Demo() {
  const [from, setFrom] = React.useState<number | null>(9 * 60 + 30);
  const [to, setTo] = React.useState<number | null>(11 * 60);
  const long = from !== null && to !== null ? to - from : 0;
  return (
    <Panel className="max-w-80">
      <PanelHead title="Studio visit" note={long > 0 ? `${Math.floor(long / 60)} h ${long % 60} min` : "Ends before it starts"} className="mb-4" />
      <div className="grid grid-cols-2 gap-2.5">
        <TimePicker label="From" value={from} onValueChange={setFrom} />
        <TimePicker label="To" value={to} onValueChange={setTo} />
      </div>
    </Panel>
  );
}
