"use client";

import { Panel } from "@/components/ui/kit";
import { TreeView } from "@/components/ui/tree-view";

export default function Demo() {
  return (
    <Panel className="min-h-72 max-w-72 p-2">
      <TreeView
        label="Files"
        open={["src", "src/rooms"]}
        nodes={[
          {
            name: "src",
            children: [
              { name: "rooms", children: [{ name: "kitchen.tsx" }, { name: "attic.tsx" }] },
              { name: "lamps", children: [{ name: "desk.tsx" }, { name: "floor.tsx" }] },
              { name: "house.css" },
            ],
          },
          { name: "pictures", children: [{ name: "front.avif" }, { name: "garden.avif" }] },
          { name: "readme.md" },
        ]}
      />
    </Panel>
  );
}
