"use client";

import * as React from "react";

import { DateReel } from "@/components/ui/date-reel";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  const [day, setDay] = React.useState(new Date(1994, 6, 18));
  return (
    <Panel className="max-w-80 text-center">
      <p className="m-0 mb-2 text-[15px] font-semibold">When were you born?</p>
      <DateReel value={day} onValueChange={setDay} years={[1930, 2020]} />
      <p className="m-0 mt-2 text-[13px] text-muted-foreground">A {day.toLocaleDateString("en-GB", { weekday: "long" })}</p>
    </Panel>
  );
}
