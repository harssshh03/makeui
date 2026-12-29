"use client";

import * as React from "react";
import { ArrowUpIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { ModelPicker } from "@/components/ui/model-picker";

export default function Demo() {
  const [value, setValue] = React.useState("heron");
  return (
    <div className="w-full max-w-sm rounded-3xl bg-bg p-2 text-sm text-fg shadow-[var(--shadow-tactile-surface)]">
      <p className="m-0 px-3 pt-2.5 pb-9 text-muted-foreground">Plan a walk for a rainy Sunday</p>
      <div className="flex items-center justify-between">
        <ModelPicker
          value={value}
          onValueChange={setValue}
          models={[
            { id: "heron", name: "Heron", good: "Thinks before it answers", fast: 2, price: 3 },
            { id: "osprey", name: "Osprey", good: "Writes code and fixes it", fast: 2, price: 2 },
            { id: "wren", name: "Wren", good: "Quick, for small things", fast: 3, price: 1 },
          ]}
        />
        <Btn size="icon" tone="solid" aria-label="Send" className="size-9 rounded-xl">
          <ArrowUpIcon weight="bold" className="size-4" />
        </Btn>
      </div>
    </div>
  );
}
