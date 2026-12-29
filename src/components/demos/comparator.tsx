"use client";

import { Comparator } from "@/components/ui/comparator";

export default function Demo() {
  return (
    <Comparator
      title="Us, paper and the others"
      names={["Fieldnote", "Paper", "Other apps"]}
      rows={[
        { label: "Works in the rain", values: [true, false, true] },
        { label: "Works with no signal", values: [true, true, false] },
        { label: "Finds a word from last May", values: [true, false, true] },
        { label: "Knows where you stood", values: [true, false, "Sometimes"] },
        { label: "Starts in", values: ["1 second", "At once", "6 seconds"] },
      ]}
      fair="Paper is still better for drawing, and it never runs out of battery. Bring some."
    />
  );
}
