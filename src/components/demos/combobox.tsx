"use client";

import * as React from "react";

import { Combobox } from "@/components/ui/combobox";

const ZONES = [
  { value: "lis", label: "Lisbon", note: "GMT+0" },
  { value: "ber", label: "Berlin", note: "GMT+1" },
  { value: "lag", label: "Lagos", note: "GMT+1" },
  { value: "del", label: "Delhi", note: "GMT+5:30" },
  { value: "tok", label: "Tokyo", note: "GMT+9" },
  { value: "syd", label: "Sydney", note: "GMT+10" },
  { value: "nyc", label: "New York", note: "GMT−5" },
  { value: "sao", label: "São Paulo", note: "GMT−3" },
];

export default function Demo() {
  const [zone, setZone] = React.useState<string | null>("tok");
  return (
    <div className="w-full max-w-72">
      <Combobox label="Time zone" placeholder="Pick a city" options={ZONES} value={zone} onValueChange={setZone} />
    </div>
  );
}
