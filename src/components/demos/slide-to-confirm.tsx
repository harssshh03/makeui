"use client";

import * as React from "react";

import { Btn, Panel } from "@/components/ui/kit";
import { SlideToConfirm } from "@/components/ui/slide-to-confirm";

export default function Demo() {
  const [done, setDone] = React.useState(false);
  return (
    <Panel className="flex max-w-sm flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <span className="text-body">Total today</span>
        <span className="text-lg font-semibold tabular-nums">$86.00</span>
      </div>
      <SlideToConfirm label="Slide to pay" confirmedLabel="Paid" confirmed={done} onConfirmedChange={setDone} />
      {done ? (
        <Btn tone="quiet" onClick={() => setDone(false)}>Do it again</Btn>
      ) : null}
    </Panel>
  );
}
