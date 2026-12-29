"use client";

import { SearchField } from "@/components/ui/search-field";

const PLACES = [
  { id: "1", title: "Kyoto", note: "Japan" },
  { id: "2", title: "Kotor", note: "Montenegro" },
  { id: "3", title: "Tokyo", note: "Japan" },
  { id: "4", title: "Kolkata", note: "India" },
  { id: "5", title: "Oslo", note: "Norway" },
  { id: "6", title: "Porto", note: "Portugal" },
  { id: "7", title: "Lisbon", note: "Portugal" },
];

export default function Demo() {
  return (
    <div className="flex min-h-64 w-full justify-center">
      <SearchField items={PLACES} placeholder="Search places" defaultQuery="ko" className="self-start" />
    </div>
  );
}
