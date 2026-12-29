"use client";

import * as React from "react";

import { Calendar } from "@/components/ui/calendar";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  const [day, setDay] = React.useState<Date | null>(new Date(2026, 9, 16));
  return (
    <Panel className="max-w-80">
      <Calendar value={day} onValueChange={setDay} today={new Date(2026, 9, 9)} marks={["2026-10-05", "2026-10-13", "2026-10-22", "2026-10-23"]} />
    </Panel>
  );
}
