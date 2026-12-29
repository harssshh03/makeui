"use client";

import { ImageTrail } from "@/components/ui/image-trail";

const PICTURES = ["valley", "poppies", "cove", "dusk", "lavender", "mist", "peak", "shore"].map((n) => `/images/nature/${n}-640.avif`);

export default function Demo() {
  return (
    <ImageTrail images={PICTURES}>
      <p className="m-0 text-[13px] text-muted-foreground">Take the pointer for a walk</p>
    </ImageTrail>
  );
}
