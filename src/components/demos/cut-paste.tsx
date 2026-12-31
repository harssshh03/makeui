"use client";

import * as React from "react";
import { ArrowUUpLeftIcon } from "@phosphor-icons/react";

import { CutPaste } from "@/components/ui/cut-paste";
import { Btn } from "@/components/ui/kit";

const LETTER = [
  "The ferry leaves at nine from the small pier behind the fish market. Buy your ticket on board. It takes forty minutes, and the left side has the view.",
  "The path to the lighthouse starts at the red gate. Bring water and a warm sweater. The last boat back leaves at six.",
];

export default function Demo() {
  const [past, setPast] = React.useState<string[][]>([]);
  const [text, setText] = React.useState(LETTER);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <CutPaste
        peek
        title="A day on the island"
        value={text}
        onValueChange={(next) => {
          setPast([...past, text]);
          setText(next);
        }}
      />
      <Btn
        tone="soft"
        disabled={!past.length}
        onClick={() => {
          setText(past.at(-1)!);
          setPast(past.slice(0, -1));
        }}
      >
        <ArrowUUpLeftIcon weight="bold" className="size-4" aria-hidden="true" />
        Undo
      </Btn>
    </div>
  );
}
