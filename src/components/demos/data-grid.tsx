"use client";

import * as React from "react";

import { DataGrid, type GridRow } from "@/components/ui/data-grid";

export default function Demo() {
  const [rows, setRows] = React.useState<GridRow[]>([
    { plant: "Tomato", bed: "South", count: 24, kilos: 61 },
    { plant: "Pumpkin", bed: "East", count: 6, kilos: 48 },
    { plant: "Basil", bed: "South", count: 40, kilos: 5 },
    { plant: "Carrot", bed: "North", count: 120, kilos: 18 },
    { plant: "Beans", bed: "Fence", count: 32, kilos: 14 },
  ]);
  return (
    <div className="flex w-full max-w-104 flex-col gap-3">
      <DataGrid
        label="What we grew"
        rows={rows}
        onChange={setRows}
        columns={[
          { key: "plant", label: "Plant", grow: 1.4 },
          { key: "bed", label: "Bed" },
          { key: "count", label: "Plants", type: "number" },
          { key: "kilos", label: "Kilos", type: "number" },
        ]}
      />
      <p className="m-0 px-3 text-xs text-muted-foreground tabular-nums">
        {rows.reduce((n, r) => n + Number(r.kilos), 0)} kilos in all. Press a cell and type.
      </p>
    </div>
  );
}
