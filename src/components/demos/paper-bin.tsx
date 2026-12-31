"use client";

import * as React from "react";
import { ArrowUUpLeftIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { PaperBin, type BinFile } from "@/components/ui/paper-bin";

/** A clean page: one dark line for the title, and a few quiet ones under it. */
const page = (title: number, lines: number[]) => (
  <svg viewBox="0 0 84 108" fill="none" strokeLinecap="round" aria-hidden="true">
    <path d={`M13 18H${13 + title}`} stroke="#3a3b47" strokeWidth="4" />
    <path d={lines.map((wide, i) => `M13 ${34 + i * 10}H${13 + wide}`).join("")} stroke="#d3d5de" strokeWidth="3" />
  </svg>
);

const FILES: BinFile[] = [
  { id: "notes", name: "Old notes", art: page(30, [58, 50, 56, 32]) },
  { id: "draft", name: "First draft", art: page(42, [54, 58, 46, 58, 52, 24]) },
  { id: "list", name: "Last year's list", art: page(24, [40, 52, 34, 46, 28]) },
];

export default function Demo() {
  const [binned, setBinned] = React.useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <PaperBin peek files={FILES} binned={binned} onBinnedChange={setBinned} />
      <Btn tone="soft" disabled={!binned.length} onClick={() => setBinned([])}>
        <ArrowUUpLeftIcon weight="bold" className="size-4" aria-hidden="true" />
        Put back
      </Btn>
    </div>
  );
}
