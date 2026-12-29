"use client";

import * as React from "react";

import { QuantityMorph } from "@/components/ui/quantity-morph";

export default function Demo() {
  const [value, setValue] = React.useState(0);
  return <QuantityMorph item="Red gloves" value={value} onValueChange={setValue} />;
}
