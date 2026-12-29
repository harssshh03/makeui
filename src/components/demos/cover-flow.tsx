"use client";

import { CoverFlow, type Cover } from "@/components/ui/cover-flow";

const COVERS: Cover[] = [
  { id: "mist", title: "Low Cloud", note: "Alder and the Pines", src: "/images/nature/mist-640.avif" },
  { id: "dusk", title: "Last Light Out", note: "Ruth Cole", src: "/images/nature/dusk-640.avif" },
  { id: "stars", title: "No Lamps", note: "Northline", src: "/images/nature/stars-640.avif" },
  { id: "lake", title: "Still Water", note: "Asha Rao", src: "/images/nature/lake-640.avif" },
  { id: "poppies", title: "Red Field", note: "The Closed Shoes", src: "/images/nature/poppies-640.avif" },
  { id: "peak", title: "Above It", note: "Tom Ito", src: "/images/nature/peak-640.avif" },
  { id: "lavender", title: "Two Weeks in June", note: "Mina Okafor", src: "/images/nature/lavender-640.avif" },
];

export default function Demo() {
  return <CoverFlow label="Records" covers={COVERS} start={3} />;
}
