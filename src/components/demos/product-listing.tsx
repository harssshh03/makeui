"use client";

import { ProductListing, type Product } from "@/components/ui/product-listing";

const photo = (n: string) => `/images/nature/${n}-640.avif`;
const PRINTS: Product[] = [
  { id: "1", name: "Still lake", by: "Asha Rao", price: 60, image: photo("lake"), mood: "Calm", colour: "Green" },
  { id: "2", name: "First fog", by: "Tom Ito", price: 45, image: photo("mist"), mood: "Quiet", colour: "Grey" },
  { id: "3", name: "Last light", by: "Sofia Lind", price: 80, image: photo("dusk"), mood: "Warm", colour: "Blue" },
  { id: "4", name: "Purple rows", by: "Mina Okafor", price: 55, image: photo("lavender"), mood: "Warm", colour: "Purple" },
  { id: "5", name: "Above it all", by: "Leo Martin", price: 95, image: photo("peak"), mood: "Quiet", colour: "Grey" },
  { id: "6", name: "Night walk", by: "Tom Ito", price: 120, image: photo("stars"), mood: "Quiet", colour: "Purple" },
  { id: "7", name: "Small boat", by: "Asha Rao", price: 70, image: photo("cove"), mood: "Calm", colour: "Green", gone: true },
  { id: "8", name: "Poppies", by: "Mina Okafor", price: 40, image: photo("poppies"), mood: "Warm", colour: "Red" },
  { id: "9", name: "Morning tide", by: "Sofia Lind", price: 65, image: photo("shore"), mood: "Calm", colour: "Blue" },
  { id: "10", name: "Five hills", by: "Leo Martin", price: 85, image: photo("hills"), mood: "Calm", colour: "Green" },
];

export default function Demo() {
  return <ProductListing title="Prints" products={PRINTS} />;
}
