"use client";

import * as React from "react";

import { MultiSelect } from "@/components/ui/multi-select";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label) => ({ value: label.slice(0, 3), label }));

export default function Demo() {
  const [days, setDays] = React.useState(["Mon", "Wed", "Fri"]);
  return (
    <div className="w-full max-w-88">
      <MultiSelect label="Delivery days" placeholder="Add a day" options={DAYS} value={days} onValueChange={setDays} />
    </div>
  );
}
