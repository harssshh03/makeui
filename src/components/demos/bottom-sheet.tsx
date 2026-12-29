"use client";

import * as React from "react";
import { CaretRightIcon } from "@phosphor-icons/react";

import { BottomSheet } from "@/components/ui/bottom-sheet";

const WALKS = [
  { name: "Round the lake", note: "4 km, flat" },
  { name: "Up to the hut", note: "7 km, steep at the end" },
  { name: "Waterfall path", note: "3 km, wet stones" },
  { name: "Old forest road", note: "9 km, shade all day" },
  { name: "Ridge and back", note: "12 km, start early" },
];

export default function Demo() {
  const [stop, setStop] = React.useState(1);
  return (
    <div className="relative h-120 w-68 overflow-hidden rounded-[36px] bg-accent shadow-[var(--shadow-tactile-raised)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/nature/lake-1600.avif" alt="A still lake below the mountains" className="absolute inset-0 size-full object-cover" />
      <BottomSheet
        label="Walks near here"
        stop={stop}
        onStopChange={setStop}
        head={
          <div className="flex items-baseline justify-between">
            <h3 className="m-0 text-lg font-semibold tracking-tight">Mirror Lake</h3>
            <span className="text-[13px] text-muted-foreground">5 walks</span>
          </div>
        }
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {WALKS.map((walk) => (
            <li key={walk.name} className="flex items-center gap-3 border-0 border-b border-solid border-line py-3 last:border-b-0">
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{walk.name}</span>
                <span className="text-[13px] text-muted-foreground">{walk.note}</span>
              </span>
              <CaretRightIcon weight="bold" className="size-3.5 text-muted-foreground" />
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}
