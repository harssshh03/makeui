"use client";

import { ExpandableFeatures } from "@/components/ui/expandable-features";

export default function Demo() {
  return (
    <ExpandableFeatures
      title="Made for a long day outside"
      features={[
        { title: "Works without a signal", text: "Write all day in the valley. It sends everything when you are back near a road.", image: { src: "/images/nature/valley-1600.avif", alt: "A green valley under low cloud" } },
        { title: "Knows where you stood", text: "Every note keeps its place on the map, so you can find that spring again next year.", image: { src: "/images/nature/peak-1600.avif", alt: "A mountain peak in evening light" } },
        { title: "Reads your handwriting", text: "Take a picture of the paper page. It becomes text you can search.", image: { src: "/images/nature/lavender-1600.avif", alt: "Rows of lavender" } },
      ]}
    />
  );
}
