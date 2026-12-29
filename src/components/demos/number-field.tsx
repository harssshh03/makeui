"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { NumberField } from "@/components/ui/number-field";

export default function Demo() {
  const [seats, setSeats] = React.useState(3);
  return (
    <Panel className="flex items-center justify-between gap-4">
      <div>
        <h3 className="m-0 text-[15px] font-semibold">Seats</h3>
        <p className="m-0 text-[13px] text-muted-foreground tabular-nums">${seats * 12} a month</p>
      </div>
      <NumberField label="Seats" value={seats} onValueChange={setSeats} min={1} max={25} />
    </Panel>
  );
}
