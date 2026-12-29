"use client";

import { TreeTable } from "@/components/ui/tree-table";

export default function Demo() {
  return (
    <TreeTable
      className="max-w-104"
      columns={["Building the shed", "Planned", "Spent"]}
      format={(v) => `$${v.toLocaleString("en-US")}`}
      open={["wood"]}
      rows={[
        {
          id: "wood",
          name: "Wood",
          children: [
            { id: "frame", name: "Frame", values: [620, 585] },
            { id: "boards", name: "Boards", values: [840, 910] },
          ],
        },
        {
          id: "roof",
          name: "Roof",
          children: [
            { id: "felt", name: "Felt", values: [180, 175] },
            { id: "gutter", name: "Gutter", values: [90, 0] },
          ],
        },
        { id: "paint", name: "Paint", values: [120, 96] },
      ]}
    />
  );
}
