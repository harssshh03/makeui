"use client";

import * as React from "react";

import { CallInsights } from "@/components/ui/call-insights";

const TALK = [
  [0, 4, 70], [1, 74, 190], [0, 196, 240], [1, 246, 420], [0, 428, 520], [1, 526, 610], [0, 616, 640], [1, 648, 905], [0, 912, 1010], [1, 1016, 1180], [0, 1186, 1330], [1, 1336, 1420],
].map(([who, from, to]) => ({ who: who as 0 | 1, from: from!, to: to! }));

export default function Demo() {
  const [at, setAt] = React.useState(652);
  return (
    <CallInsights
      title="Alder Walks"
      people={["You", "Ruth"]}
      length={1440}
      talk={TALK}
      at={at}
      onAtChange={setAt}
      moments={[
        { at: 262, label: "Likes", text: "that maps work without signal", mood: "good" },
        { at: 648, label: "Worried", text: "that half the team never opens it", mood: "bad" },
        { at: 1024, label: "Asked", text: "what happens to old trails" },
        { at: 1342, label: "Agreed", text: "to a short call with the guides", mood: "good" },
      ]}
    />
  );
}
