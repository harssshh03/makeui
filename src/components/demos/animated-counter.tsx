"use client";

import * as React from "react";

import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [value, setValue] = React.useState(1284.5);
  return (
    <div className="flex flex-col items-center gap-7">
      <AnimatedCounter
        value={value}
        format={{ style: "currency", currency: "USD" }}
        className="text-6xl font-semibold tracking-[-0.04em] text-fg"
      />
      <div className="flex gap-2">
        <Btn className="bg-bg" onClick={() => setValue(Math.max(0, value - 137.25))}>Refund $137.25</Btn>
        <Btn tone="solid" onClick={() => setValue(value + 248.5)}>Sell for $248.50</Btn>
      </div>
    </div>
  );
}
