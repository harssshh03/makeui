"use client";

import { Btn } from "@/components/ui/kit";
import { SecondaryHero } from "@/components/ui/secondary-hero";

export default function Demo() {
  return (
    <SecondaryHero
      trail={[
        { label: "Fieldnote", href: "#home" },
        { label: "Schools", href: "#schools" },
      ]}
      title="Take the class outside"
      text="One notebook for thirty children. They write, draw and record, and you see it all in one place when you are back in the warm."
      image={{ src: "/images/nature/poppies-1600.avif", alt: "A field of poppies" }}
    >
      <Btn tone="solid" className="h-11 rounded-2xl px-5 text-sm">
        Get it for your school
      </Btn>
    </SecondaryHero>
  );
}
