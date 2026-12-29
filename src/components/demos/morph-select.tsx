"use client";

import * as React from "react";
import { BicycleIcon, StorefrontIcon, VanIcon } from "@phosphor-icons/react";

import { MorphSelect } from "@/components/ui/morph-select";

const WAYS = [
  { value: "bike", label: "Bike courier", note: "Today, before 18:00", icon: <BicycleIcon className="size-5" /> },
  { value: "van", label: "Van", note: "Tomorrow morning", icon: <VanIcon className="size-5" /> },
  { value: "shop", label: "Pick it up", note: "Ready in an hour", icon: <StorefrontIcon className="size-5" /> },
];

export default function Demo() {
  const [way, setWay] = React.useState("bike");
  return (
    <div className="flex min-h-64 w-full max-w-72 flex-col">
      <MorphSelect label="How should it arrive?" options={WAYS} value={way} onValueChange={setWay} defaultOpen />
    </div>
  );
}
