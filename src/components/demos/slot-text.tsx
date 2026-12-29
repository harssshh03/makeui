"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { SlotText } from "@/components/ui/slot-text";

const BOARD = [
  ["10:24", "Harbour", "4"],
  ["10:31", "Old town", "1"],
  ["10:40", "Lighthouse", "7"],
  ["10:52", "Mill lane", "2"],
  ["11:05", "The moor", "5"],
] as const;

export default function Demo() {
  const [first, setFirst] = React.useState(0);
  return (
    <div className="flex w-fit max-w-full flex-col gap-3 rounded-3xl bg-[#17171a] p-4 shadow-[var(--shadow-tactile-raised)]">
      <div className="flex flex-col gap-1.5">
        {[0, 1, 2].map((row) => {
          const [time, to, gate] = BOARD[(first + row) % BOARD.length]!;
          return (
            <div key={row} className="flex gap-2.5 text-[15px] max-[440px]:gap-1.5 max-[440px]:text-[11px]">
              <SlotText text={time} length={5} className="text-[#ffc774] [font-size:inherit]" />
              <SlotText text={to} length={10} className="[font-size:inherit]" />
              <SlotText text={gate} length={1} className="[font-size:inherit]" />
            </div>
          );
        })}
      </div>
      <Btn onClick={() => setFirst(first + 1)} className="bg-white/10 text-white hover:bg-white/16">
        Next train leaves
      </Btn>
    </div>
  );
}
