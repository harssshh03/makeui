"use client";

import * as React from "react";

import { SkyWatch } from "@/components/ui/sky-watch";

export default function Demo() {
  const [time, setTime] = React.useState(10 * 60 + 10);
  return <SkyWatch value={time} onValueChange={setTime} />;
}
