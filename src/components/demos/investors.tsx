"use client";

import { CompassIcon, WavesIcon } from "@phosphor-icons/react";

import { Investors } from "@/components/ui/investors";

export default function Demo() {
  return (
    <Investors
      round="$6M, spring 2026"
      title="Backed by people who own boots"
      investors={[
        { name: "Ruth Cole", firm: "Northline", mark: <CompassIcon weight="fill" />, quote: "They showed us the app in a storm. It was the only thing still working." },
        { name: "Omar Said", firm: "Tidewell", mark: <WavesIcon weight="bold" />, quote: "I have invested in forty companies. This is the one I use on Sundays." },
        { name: "Greta Holm", firm: "Alder" },
        { name: "Jonas Weir", firm: "On his own" },
        { name: "Ines Duarte", firm: "Basalt" },
        { name: "Kai Mori", firm: "On his own" },
      ]}
    />
  );
}
