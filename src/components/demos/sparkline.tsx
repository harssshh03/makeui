"use client";

import { Panel } from "@/components/ui/kit";
import { Sparkline } from "@/components/ui/sparkline";

const ROWS = [
  { name: "Harbor", now: "412", values: [31, 34, 33, 38, 41, 40, 46, 52] },
  { name: "Mill Lane", now: "286", values: [44, 41, 42, 37, 35, 36, 31, 29] },
  { name: "Old Town", now: "198", values: [18, 22, 19, 25, 21, 24, 26, 27] },
];

export default function Demo() {
  return (
    <Panel className="max-w-84">
      <p className="m-0 mb-4 text-[15px] leading-relaxed text-body">
        Visits went up <Sparkline label="Visits" values={[12, 14, 13, 18, 17, 22, 28, 31]} /> after the new sign, mostly in one shop.
      </p>
      <ul className="m-0 flex list-none flex-col p-0">
        {ROWS.map((row) => (
          <li key={row.name} className="flex h-12 items-center gap-4">
            <span className="flex-1 font-medium">{row.name}</span>
            <Sparkline trend fill label={row.name} values={row.values} className="h-7 w-28" />
            <span className="w-9 text-right tabular-nums">{row.now}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
