"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TextMorph } from "@/components/ui/text-morph";

const WORDS = ["Pack", "Packing", "Packed", "On its way", "Home"];

export default function Demo() {
  const [i, setI] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-6">
      <TextMorph className="text-5xl font-semibold tracking-[-0.04em] text-fg">{WORDS[i]!}</TextMorph>
      <Btn onClick={() => setI((i + 1) % WORDS.length)}>Next word</Btn>
    </div>
  );
}
