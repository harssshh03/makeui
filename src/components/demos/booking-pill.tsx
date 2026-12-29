"use client";

import * as React from "react";

import { BookingPill, type BookingValue } from "@/components/ui/booking-pill";

const PLACES = [
  { id: "cove", name: "Rocky Cove", note: "Two hours away" },
  { id: "lake", name: "Mirror Lake", note: "Cabins and boats" },
  { id: "ridge", name: "Pine Ridge", note: "Good for walking" },
  { id: "dunes", name: "White Dunes", note: "Warm until October" },
];
const DAYS = Array.from({ length: 28 }, (_, i) => new Date(2026, 8, 7 + i));

export default function Demo() {
  const [trip, setTrip] = React.useState<BookingValue>({ place: "lake", nights: [9, 13], adults: 2, children: 1 });
  return (
    <div className="flex min-h-76 w-full justify-center">
      <BookingPill places={PLACES} days={DAYS} value={trip} onValueChange={setTrip} onSearch={() => {}} defaultOpen="when" />
    </div>
  );
}
