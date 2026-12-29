"use client";

import * as React from "react";

import { ColorPicker } from "@/components/ui/color-picker";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  const [color, setColor] = React.useState("#2f8f7a");
  return (
    <Panel className="max-w-72">
      <ColorPicker value={color} onValueChange={setColor} swatches={["#1b1b1f", "#2f8f7a", "#6c70f1", "#e8720c", "#d64f7f", "#e5b93c"]} />
    </Panel>
  );
}
