"use client";

import { InfiniteMoodboard } from "@/components/ui/infinite-moodboard";

const TILES = [
  { id: "mist", alt: "Pines in mist" },
  { id: "poppies", alt: "A field of poppies" },
  { id: "cove", alt: "Forest and blue water from above" },
  { id: "dusk", alt: "Pink dusk on a beach" },
  { id: "lake", alt: "A green alpine lake" },
  { id: "stars", alt: "Stars over snow" },
  { id: "lavender", alt: "Lavender at sunset" },
  { id: "peak", alt: "A peak above the clouds" },
  { id: "shore", alt: "A low sun over the shore" },
  { id: "hills", alt: "Soft hills" },
  { id: "cabin", alt: "A boathouse on a lake" },
].map((t) => ({ ...t, src: `/images/nature/${t.id}-640.avif` }));

export default function Demo() {
  return <InfiniteMoodboard tiles={TILES} />;
}
