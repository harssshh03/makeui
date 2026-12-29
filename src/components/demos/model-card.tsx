"use client";

import * as React from "react";

import { ModelCard } from "@/components/ui/model-card";

export default function Demo() {
  const [picked, setPicked] = React.useState(false);
  return (
    <ModelCard
      name="Heron"
      by="Northline"
      text="Patient with long documents and good at saying what it does not know."
      picture={<span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/images/nature/cabin-640.avif)" }} />}
      clever={5}
      fast={3}
      facts={[
        { label: "Remembers", value: "a thick book" },
        { label: "A million words in", value: "$2.70" },
        { label: "A million words out", value: "$13.30" },
      ]}
      picked={picked}
      onPick={() => setPicked(!picked)}
    />
  );
}
