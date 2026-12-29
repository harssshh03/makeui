"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { Slider } from "@/components/ui/slider";

export default function Demo() {
  const [value, setValue] = React.useState(40);
  return (
    <Panel className="max-w-sm p-6">
      <Slider label="Volume" value={value} onValueChange={setValue} formatValue={(v) => `${v}%`} />
    </Panel>
  );
}
