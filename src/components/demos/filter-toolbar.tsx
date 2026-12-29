"use client";

import * as React from "react";

import { FilterToolbar, type Filter } from "@/components/ui/filter-toolbar";
import { Panel } from "@/components/ui/kit";

const FIELDS = [
  { key: "state", label: "State", options: ["Open", "Waiting", "Done"] },
  { key: "owner", label: "Owner", options: ["Asha", "Leo", "Mina", "Tom"] },
  { key: "room", label: "Room", options: ["Kitchen", "Garden", "Attic"] },
];
const TASKS = [
  { name: "Fix the back gate", state: "Open", owner: "Leo", room: "Garden" },
  { name: "Order new handles", state: "Waiting", owner: "Asha", room: "Kitchen" },
  { name: "Paint the window", state: "Open", owner: "Mina", room: "Attic" },
  { name: "Plant the plum tree", state: "Open", owner: "Tom", room: "Garden" },
  { name: "Seal the sink", state: "Done", owner: "Leo", room: "Kitchen" },
];

export default function Demo() {
  const [filters, setFilters] = React.useState<Filter[]>([{ key: "state", not: false, value: "Open" }]);
  const seen = TASKS.filter((t) => filters.every((f) => (t[f.key as keyof typeof t] === f.value) !== f.not));
  return (
    <Panel className="min-h-70 max-w-110">
      <FilterToolbar fields={FIELDS} value={filters} onChange={setFilters} result={`${seen.length} of ${TASKS.length}`} />
      <ul className="m-0 mt-4 flex list-none flex-col p-0">
        {seen.map((t) => (
          <li key={t.name} className="flex h-10 items-center justify-between gap-3">
            <span className="truncate">{t.name}</span>
            <span className="text-[13px] text-muted-foreground">{t.owner}</span>
          </li>
        ))}
        {seen.length ? null : <li className="py-6 text-center text-muted-foreground">Nothing like that. Try fewer filters.</li>}
      </ul>
    </Panel>
  );
}
