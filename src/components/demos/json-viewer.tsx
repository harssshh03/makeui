"use client";

import { JsonViewer } from "@/components/ui/json-viewer";

export default function Demo() {
  return (
    <JsonViewer
      className="max-w-100"
      open={2}
      data={{
        order: "A-2041",
        paid: true,
        total: 48.5,
        customer: { name: "Mina Okafor", city: "Bergen", note: null },
        items: [
          { name: "Lantern", count: 1, price: 32 },
          { name: "Matches", count: 3, price: 5.5 },
        ],
        tags: ["gift", "first order"],
      }}
    />
  );
}
