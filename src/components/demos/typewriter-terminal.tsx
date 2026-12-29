"use client";

import { TypewriterTerminal } from "@/components/ui/typewriter-terminal";

export default function Demo() {
  return (
    <TypewriterTerminal
      className="max-w-104"
      where="~/lighthouse"
      steps={[
        { run: "beam check", out: ["Looking at 42 lamps", "✓ 41 are fine", "Lamp 17 is a little dim"] },
        { run: "beam fix 17", out: ["Cleaning the glass", "✓ Bright again in 3 s"] },
      ]}
    />
  );
}
