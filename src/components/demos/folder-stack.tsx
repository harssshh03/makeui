"use client";

import { Folder } from "@/components/ui/folder-stack";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-12 pt-6">
      <Folder size="default" tone="amber" label="Holiday" count={18} papers={[{ id: "1", label: "tickets" }, { id: "2", label: "map" }, { id: "3", label: "hotel" }]} />
      <Folder size="lg" tone="blue" label="Taxes" count={4} papers={[{ id: "4", label: "2025" }, { id: "5", label: "2026" }, { id: "6", label: "letters" }]} />
    </div>
  );
}
