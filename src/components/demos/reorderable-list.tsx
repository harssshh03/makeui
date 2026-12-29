"use client";

import * as React from "react";

import { ReorderableList, type ReorderItem } from "@/components/ui/reorderable-list";

export default function Demo() {
  const [items, setItems] = React.useState<ReorderItem[]>([
    { id: "a", label: "Boil the potatoes", note: "20 min" },
    { id: "b", label: "Chop the herbs", note: "5 min" },
    { id: "c", label: "Warm the plates", note: "8 min" },
    { id: "d", label: "Fry the fish", note: "6 min" },
    { id: "e", label: "Call everyone", note: "1 min" },
  ]);
  return <ReorderableList label="Dinner, step by step" items={items} onChange={setItems} className="max-w-88" />;
}
