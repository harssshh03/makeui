"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { RangeHistogramSlider } from "@/components/ui/range-histogram-slider";

const NIGHTS = [2, 5, 9, 16, 24, 31, 36, 33, 27, 22, 18, 12, 9, 7, 5, 6, 3, 2, 1, 1];

export default function Demo() {
  const [price, setPrice] = React.useState<[number, number]>([90, 240]);
  return (
    <Panel className="max-w-80">
      <RangeHistogramSlider
        label="Price a night"
        counts={NIGHTS}
        min={40}
        max={440}
        step={10}
        value={price}
        onValueChange={setPrice}
        format={(v) => `$${v}`}
      />
    </Panel>
  );
}
