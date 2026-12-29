"use client";

import { FeaturesCarousel } from "@/components/ui/features-carousel";

export default function Demo() {
  return (
    <FeaturesCarousel
      title="A notebook for every place"
      features={[
        { title: "Under the stars", text: "The screen goes red, so your eyes stay used to the dark.", image: "/images/nature/stars-1600.avif" },
        { title: "By the water", text: "Drops do not press buttons. Fingers do.", image: "/images/nature/lake-1600.avif" },
        { title: "In the fog", text: "It buzzes when you are close to your next dot.", image: "/images/nature/mist-1600.avif" },
        { title: "On the hill", text: "One key, held down, writes what you say.", image: "/images/nature/dusk-1600.avif" },
        { title: "At the shore", text: "Tides are already written on today’s page.", image: "/images/nature/shore-1600.avif" },
      ]}
    />
  );
}
