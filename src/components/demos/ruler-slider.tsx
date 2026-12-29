"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { RulerSlider } from "@/components/ui/ruler-slider";

export default function Demo() {
  const [weight, setWeight] = React.useState(68.5);
  return (
    <Panel className="max-w-80">
      <RulerSlider label="Weight" unit="kg" min={40} max={120} step={0.5} value={weight} onValueChange={setWeight} />
    </Panel>
  );
}
