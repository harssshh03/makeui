"use client";

import * as React from "react";

import { Countdown } from "@/components/ui/countdown";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [end, setEnd] = React.useState(() => new Date(Date.now() + (2 * 86400 + 5 * 3600 + 18 * 60 + 40) * 1000));
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="m-0 text-[15px] font-semibold text-fg">The night train opens for booking</p>
      <Countdown to={end} label="Booking opens in">
        <Btn tone="solid" onClick={() => setEnd(new Date(end.getTime() + 60000))}>
          Book a bed
        </Btn>
      </Countdown>
    </div>
  );
}
