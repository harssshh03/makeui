"use client";

import { ProductGallery } from "@/components/ui/product-gallery";

export default function Demo() {
  return (
    <ProductGallery
      name="Five places, a set of prints"
      images={[
        { src: "/images/nature/cove-1600.avif", alt: "A small cove with green water" },
        { src: "/images/nature/hills-1600.avif", alt: "Forest meeting a lake from above" },
        { src: "/images/nature/poppies-1600.avif", alt: "Red poppies in a field" },
        { src: "/images/nature/dusk-1600.avif", alt: "A pink sky over the sea" },
        { src: "/images/nature/peak-1600.avif", alt: "A cold mountain top" },
      ]}
    />
  );
}
