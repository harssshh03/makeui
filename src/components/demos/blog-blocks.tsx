"use client";

import { BlogBlocks } from "@/components/ui/blog-blocks";

export default function Demo() {
  return (
    <BlogBlocks
      title="Stories"
      more={{ label: "All of them", href: "#stories" }}
      posts={[
        { title: "Counting stars with cold hands", text: "Three nights on the plateau, one broken tripod and the best sky we have ever written down.", topic: "Night", date: "4 Sep", href: "#stars", image: "/images/nature/stars-1600.avif" },
        { title: "Why we draw maps by hand first", topic: "Craft", date: "21 Aug", href: "#maps", image: "/images/nature/peak-640.avif" },
        { title: "A year in one lavender field", topic: "Slow", date: "2 Aug", href: "#field", image: "/images/nature/lavender-640.avif" },
        { title: "The boat that keeps the time", topic: "Water", date: "16 Jul", href: "#boat", image: "/images/nature/cove-640.avif" },
      ]}
    />
  );
}
