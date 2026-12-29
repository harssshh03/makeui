"use client";

import { CartFly } from "@/components/ui/cart-fly";

export default function Demo() {
  return (
    <CartFly
      items={[
        { id: "lake", name: "Still lake", price: "$60", image: "/images/nature/lake-640.avif" },
        { id: "mist", name: "First fog", price: "$45", image: "/images/nature/mist-640.avif" },
        { id: "poppies", name: "Poppies", price: "$40", image: "/images/nature/poppies-640.avif" },
      ]}
    />
  );
}
