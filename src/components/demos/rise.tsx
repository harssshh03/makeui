"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { Rise } from "@/components/ui/rise";

const DAY = [
  { time: "6:20", what: "Low tide", note: "Boots, not shoes" },
  { time: "7:40", what: "Ferry leaves", note: "Pier two" },
  { time: "9:00", what: "Coffee at the lighthouse", note: "Leo brings the flask" },
  { time: "11:30", what: "Back before the wind", note: "Ruth has the map" },
];

export default function Demo() {
  const [n, setN] = React.useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <Rise key={n} className="flex w-full flex-col gap-2" gap={0.09}>
        {DAY.map((d) => (
          <div key={d.time} className="flex items-center gap-4 rounded-2xl bg-bg px-4 py-3 text-sm text-fg shadow-[var(--shadow-tactile-surface)]">
            <span className="w-10 text-[13px] text-muted-foreground tabular-nums">{d.time}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{d.what}</span>
            <span className="truncate text-[13px] text-muted-foreground">{d.note}</span>
          </div>
        ))}
      </Rise>
      <Btn tone="quiet" onClick={() => setN(n + 1)}>
        Once more
      </Btn>
    </div>
  );
}
