"use client";

import { SortableDataTable } from "@/components/ui/sortable-data-table";

const BOATS = [
  { id: "1", name: "Little Wren", home: "Bergen", length: 7, built: 1962, sails: 2 },
  { id: "2", name: "North Star", home: "Oban", length: 14, built: 1988, sails: 4 },
  { id: "3", name: "Old Friend", home: "Lerwick", length: 9, built: 1931, sails: 3 },
  { id: "4", name: "Salt", home: "Bergen", length: 11, built: 2004, sails: 3 },
  { id: "5", name: "Marigold", home: "Aarhus", length: 6, built: 1975, sails: 1 },
];

export default function Demo() {
  return (
    <SortableDataTable
      className="max-w-110"
      label="Boats in the harbour"
      rows={BOATS}
      sort="length"
      columns={[
        { key: "name", label: "Boat", render: (b) => <span className="font-medium text-fg">{b.name}</span> },
        { key: "home", label: "Home" },
        { key: "length", label: "Metres", number: true },
        { key: "built", label: "Built", number: true, render: (b) => b.built },
      ]}
    />
  );
}
