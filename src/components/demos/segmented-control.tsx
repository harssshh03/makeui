"use client";

import * as React from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";

export default function Demo() {
  const [view, setView] = React.useState("week");
  return (
    <SegmentedControl
      label="Show"
      value={view}
      onValueChange={setView}
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
        { value: "year", label: "Year" },
      ]}
    />
  );
}
