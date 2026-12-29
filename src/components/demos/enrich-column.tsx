"use client";

import * as React from "react";

import { EnrichColumn, type EnrichRow } from "@/components/ui/enrich-column";

const ROWS: EnrichRow[] = [
  { id: "alder", cells: ["Alder Walks", "Bergen"] },
  { id: "basalt", cells: ["Basalt Huts", "Oban"] },
  { id: "tide", cells: ["Tidewell", "Porto"] },
  { id: "north", cells: ["Northline", "Tromso"] },
  { id: "cirrus", cells: ["Cirrus", "Innsbruck"] },
];
const FACTS = [{ value: "14 guides", from: "their team page" }, { value: "3 guides", from: "a newspaper" }, null, { value: "41 guides", from: "their yearly report" }, { value: "8 guides", from: "their team page" }];

export default function Demo() {
  const [column, setColumn] = React.useState("How many guides?");
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    if (n >= ROWS.length) return;
    const timer = setTimeout(() => setN(n + 1), 850);
    return () => clearTimeout(timer);
  }, [n]);
  return (
    <EnrichColumn
      head={["Company", "Town"]}
      rows={ROWS}
      column={column}
      found={Object.fromEntries(ROWS.slice(0, n).map((r, i) => [r.id, FACTS[i] ?? null]))}
      busy={n < ROWS.length ? [ROWS[n]!.id] : []}
      onFill={(what) => {
        setColumn(what);
        setN(0);
      }}
    />
  );
}
