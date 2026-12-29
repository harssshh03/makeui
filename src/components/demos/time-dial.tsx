"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { TimeDial } from "@/components/ui/time-dial";

export default function Demo() {
  const [time, setTime] = React.useState(10 * 60 + 10);
  return (
    <Panel className="w-auto max-w-none p-6">
      <TimeDial value={time} onValueChange={setTime} />
    </Panel>
  );
}
