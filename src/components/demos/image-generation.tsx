"use client";

import * as React from "react";

import { ImageGeneration } from "@/components/ui/image-generation";

const ROUNDS = [
  [
    { name: "lake", alt: "A still lake between mountains" },
    { name: "mist", alt: "Mist over a forest" },
    { name: "valley", alt: "A green valley" },
    { name: "peak", alt: "A snowy peak" },
  ],
  [
    { name: "hills", alt: "Hills in soft light" },
    { name: "dusk", alt: "Mountains at dusk" },
    { name: "cabin", alt: "A cabin by the water" },
    { name: "cove", alt: "A small cove" },
  ],
];

export default function Demo() {
  const [round, setRound] = React.useState(0);
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (tick >= 60) return;
    const timer = setTimeout(() => setTick(tick + 1), 90);
    return () => clearTimeout(timer);
  }, [tick]);

  const next = () => {
    setRound(round + 1);
    setTick(0);
  };

  return (
    <ImageGeneration
      key={round}
      prompt="Mountains early in the morning, no people"
      onAgain={next}
      onMore={next}
      images={ROUNDS[round % ROUNDS.length]!.map(({ name, alt }, i) => ({
        id: name,
        alt,
        src: `/images/nature/${name}-640.avif`,
        // They start a little apart, so they do not all finish at once.
        progress: Math.min(1, Math.max(0, (tick - i * 5) / 42)),
      }))}
    />
  );
}
