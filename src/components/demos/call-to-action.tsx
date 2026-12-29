"use client";

import { CallToAction } from "@/components/ui/call-to-action";

export default function Demo() {
  return (
    <CallToAction
      title="It is nice out"
      text="Go and see something. We will keep your place."
      action={{ label: "Take a notebook", href: "#start" }}
      image={{ src: "/images/nature/dusk-1600.avif", alt: "Hills in the last light" }}
    />
  );
}
