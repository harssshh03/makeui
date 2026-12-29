"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { Progress } from "@/components/ui/progress";

export default function Demo() {
  const [value, setValue] = React.useState(18);

  React.useEffect(() => {
    const timer = setTimeout(() => setValue(value >= 100 ? 8 : Math.min(100, value + 9)), value >= 100 ? 1800 : 700);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <Panel className="grid gap-6 p-6">
      <Progress value={value} variant="linear" label="Uploading photos" />
      <Progress value={value} variant="segmented" label="Steps" tone="emerald" />
      <Progress value={value} variant="circular" label="All together" tone="brand" />
    </Panel>
  );
}
